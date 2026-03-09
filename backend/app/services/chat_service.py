import asyncio
from typing import Optional
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.extensions.errors.chat import (
    ChatThreadNotFoundError,
    ChatAccessDeniedError,
    EmptyMessageError,
)
from app.graphql.types.chat_type import (
    ChatResponseType,
    ChatResponseSuggestionType,
)
from app.graphql.types.product_types import ProductType, ProductShopItemType
from app.models.chat_thread import ChatThread, ChatMessage
from app.repositories.chat_repository import ChatRepository
from app.repositories.shopping_list_repository import ShoppingListRepository
from app.services.ai_service import AIService, ChatResponse
from app.services.redis_service import RedisService
from app.utils.database import Database
from app.utils.observability import get_logger

log = get_logger()


class ChatService:
    @classmethod
    async def create_thread(
        cls,
        session: AsyncSession,
        user_id: str,
        title: Optional[str] = None,
    ) -> ChatThread:
        """
        Create a new chat thread for user.

        Args:
            session: Database session
            user_id: Owner user ID
            title: Optional thread title

        Returns:
            Created ChatThread
        """
        thread = await ChatRepository.create_thread(session, user_id, title)
        log.info("chat.thread_created", thread_id=thread.id, user_id=user_id)
        return thread

    @classmethod
    async def send_message(
        cls,
        session: AsyncSession,
        thread_id: str,
        user_id: str,
        content: str,
        role: str = "user",
        meta: Optional[dict] = None,
    ) -> ChatMessage:
        """
        Send a message to a chat thread.

        Args:
            session: Database session
            thread_id: Target thread ID
            user_id: Sender user ID (for access validation)
            content: Message content
            role: Message role (user/assistant/system)
            meta: Optional metadata

        Returns:
            Created ChatMessage

        Raises:
            ChatThreadNotFoundError: Thread does not exist
            ChatAccessDeniedError: User does not own the thread
            EmptyMessageError: Content is empty
        """
        thread = await ChatRepository.get_thread_by_id(session, thread_id)
        if not thread:
            raise ChatThreadNotFoundError()

        if thread.user_id != user_id:
            raise ChatAccessDeniedError()

        content = content.strip()
        if not content:
            raise EmptyMessageError()

        message = await ChatRepository.create_message(
            session, thread_id, role, content, meta
        )
        await ChatRepository.update_last_message_at(session, thread_id)

        await RedisService.publish(f"chat:{thread_id}", message.id)

        log.info(
            "chat.message_sent",
            thread_id=thread_id,
            message_id=message.id,
            role=role,
        )
        return message

    @classmethod
    async def get_thread(
        cls,
        session: AsyncSession,
        thread_id: str,
        user_id: str,
    ) -> ChatThread:
        """
        Get a chat thread with access validation.

        Args:
            session: Database session
            thread_id: Thread ID
            user_id: Requesting user ID

        Returns:
            ChatThread

        Raises:
            ChatThreadNotFoundError: Thread does not exist
            ChatAccessDeniedError: User does not own the thread
        """
        thread = await ChatRepository.get_thread_by_id(session, thread_id)

        if not thread:
            raise ChatThreadNotFoundError()

        if thread.user_id != user_id:
            raise ChatAccessDeniedError()

        return thread

    @classmethod
    async def get_messages(
        cls,
        session: AsyncSession,
        thread_id: str,
        user_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[ChatMessage]:
        """
        Get messages from a chat thread with pagination.

        Args:
            session: Database session
            thread_id: Thread ID
            user_id: Requesting user ID
            limit: Max messages to return
            offset: Pagination offset

        Returns:
            List of ChatMessage

        Raises:
            ChatThreadNotFoundError: Thread does not exist
            ChatAccessDeniedError: User does not own the thread
        """
        thread = await ChatRepository.get_thread_by_id(session, thread_id)

        if not thread:
            raise ChatThreadNotFoundError()

        if thread.user_id != user_id:
            raise ChatAccessDeniedError()

        return await ChatRepository.get_messages(session, thread_id, limit, offset)

    @classmethod
    async def get_user_threads(
        cls,
        session: AsyncSession,
        user_id: str,
        limit: int = 20,
        offset: int = 0,
    ) -> list[ChatThread]:
        """
        Get user's chat threads.

        Args:
            session: Database session
            user_id: User ID
            limit: Max threads to return
            offset: Pagination offset

        Returns:
            List of ChatThread
        """
        return await ChatRepository.list_user_threads(session, user_id, limit, offset)

    @classmethod
    async def delete_thread(
        cls,
        session: AsyncSession,
        thread_id: str,
        user_id: str,
    ) -> bool:
        """
        Delete a chat thread.

        Args:
            session: Database session
            thread_id: Thread ID to delete
            user_id: Requesting user ID

        Returns:
            True if deleted

        Raises:
            ChatThreadNotFoundError: Thread does not exist
            ChatAccessDeniedError: User does not own the thread
        """
        thread = await ChatRepository.get_thread_by_id(session, thread_id)
        if not thread:
            raise ChatThreadNotFoundError()

        if thread.user_id != user_id:
            raise ChatAccessDeniedError()

        deleted = await ChatRepository.delete_thread(session, thread_id)
        if deleted:
            log.info("chat.thread_deleted", thread_id=thread_id, user_id=user_id)
        return deleted

    @classmethod
    async def send_ai_message(
        cls,
        session: AsyncSession,
        user_id: str,
        content: str,
        thread_id: Optional[str] = None,
    ) -> tuple[str, str]:
        """
        Send user message and get AI response.

        This is the main entry point for AI chat. It:
        1. Creates or gets the thread
        2. Saves user message
        3. Calls Gemini AI with function calling
        4. Saves assistant response
        5. Publishes to Redis for subscriptions

        Args:
            session: Database session
            user_id: User ID
            content: User message content
            thread_id: Optional existing thread ID

        Returns:
            Tuple of (assistant_response_text, thread_id)
        """
        content = content.strip()
        if not content:
            raise EmptyMessageError()

        # AIService handles: thread creation, message saving, Gemini call
        response_text, result_thread_id = await AIService.chat(
            session, user_id, thread_id, content
        )

        # Publish to Redis for subscriptions (notify about new messages)
        await RedisService.publish(f"chat:{result_thread_id}", "new_message")

        log.info(
            "chat.ai_message_sent",
            thread_id=result_thread_id,
            user_id=user_id,
        )

        return response_text, result_thread_id

    # =========================================================================
    # New Kanban API methods
    # =========================================================================

    @classmethod
    async def create_chat_with_message(
        cls,
        session: AsyncSession,
        user_id: str,
        text: str,
    ) -> ChatThread:
        """
        Create a new chat with first message.

        Creates ChatThread and ShoppingList with the same ID.
        Saves user message immediately, AI processing runs in background.
        Returns immediately so client can subscribe to updates.

        Args:
            session: Database session
            user_id: User ID
            text: First message text

        Returns:
            Created ChatThread (AI response will arrive via subscription)
        """
        text = text.strip()
        if not text:
            raise EmptyMessageError()

        # Generate a shared ID for chat and shopping list
        shared_id = str(uuid4())

        log.info("chat.creating", thread_id=shared_id, user_id=user_id)

        # Create chat thread with the shared ID
        thread = await ChatRepository.create_thread_with_id(
            session, shared_id, user_id, title=None
        )

        # Create shopping list with the same ID
        await ShoppingListRepository.create_with_id(
            session,
            list_id=shared_id,
            user_id=user_id,
            title="Shopping List",
            thread_id=shared_id,
        )

        # Save user message immediately
        await ChatRepository.create_message(session, thread.id, "user", text)

        log.info("chat.created", thread_id=thread.id, user_id=user_id)

        # Start AI processing in background
        asyncio.create_task(
            cls._process_first_message_background(thread.id, user_id, text)
        )

        return thread

    @classmethod
    async def _process_first_message_background(
        cls,
        thread_id: str,
        user_id: str,
        text: str,
    ) -> None:
        """
        Process first message in background: AI response + name generation.

        Runs as a background task after create_chat returns.
        Publishes updates to Redis for subscription listeners.
        """
        log.info("chat.background_processing_start", thread_id=thread_id)

        try:
            async with Database.get_session() as session:
                # Run AI and name generation in parallel
                # Note: save_user_message=False because message was saved in create_chat_with_message
                ai_task = AIService.chat_with_suggestions(
                    session, user_id, thread_id, text, save_user_message=False
                )
                name_task = AIService.generate_chat_name(text)

                # Wait for both
                (response, message_id), chat_name = await asyncio.gather(ai_task, name_task)

                # Update thread title
                await ChatRepository.update_thread_title(session, thread_id, chat_name)

                log.info(
                    "chat.background_processing_complete",
                    thread_id=thread_id,
                    chat_name=chat_name,
                    message_id=message_id,
                    suggestions_count=len(response.suggestions),
                )

            # Publish message_id to Redis for subscription
            await RedisService.publish(f"chat:{thread_id}", message_id)

        except Exception as e:
            log.error(
                "chat.background_processing_error",
                thread_id=thread_id,
                error=str(e),
                exc_info=True,
            )
            # Save error message so user knows something went wrong
            try:
                async with Database.get_session() as session:
                    error_msg = await ChatRepository.create_message(
                        session, thread_id, "assistant",
                        "Sorry, an error occurred while processing your request. Please try again."
                    )
                await RedisService.publish(f"chat:{thread_id}", error_msg.id)
            except Exception:
                log.error("chat.failed_to_save_error_message", thread_id=thread_id)

    @classmethod
    async def send_message_with_suggestions(
        cls,
        session: AsyncSession,
        chat_id: str,
        user_id: str,
        text: str,
    ) -> ChatResponseType:
        """
        Send message to chat and get AI response with product suggestions.

        Args:
            session: Database session
            chat_id: Chat/thread UUID
            user_id: User ID
            text: Message text

        Returns:
            ChatResponseType with text and suggestions
        """
        text = text.strip()
        if not text:
            raise EmptyMessageError()

        # Verify access
        thread = await ChatRepository.get_thread_by_id(session, chat_id)
        if not thread:
            raise ChatThreadNotFoundError()
        if thread.user_id != user_id:
            raise ChatAccessDeniedError()

        # Get AI response with suggestions
        response, message_id = await AIService.chat_with_suggestions(
            session, user_id, chat_id, text
        )

        # Publish message_id to Redis for subscription
        await RedisService.publish(f"chat:{chat_id}", message_id)

        log.info(
            "chat.message_with_suggestions",
            thread_id=chat_id,
            user_id=user_id,
            message_id=message_id,
            suggestions_count=len(response.suggestions),
        )

        # Convert dataclass to GraphQL types
        return cls._convert_to_graphql_response(response)

    @staticmethod
    def _convert_to_graphql_response(response: ChatResponse) -> ChatResponseType:
        """Convert AI service dataclass response to GraphQL types."""
        suggestions = []

        for group in response.suggestions:
            products = []
            for p in group.products:
                # Convert price info to GraphQL type
                prices = [
                    ProductShopItemType(
                        id=pr.sku_id,
                        shop_id=pr.chain_id,
                        shop_name=pr.chain_name,
                        product_id=pr.product_id,
                        price=pr.price,
                    )
                    for pr in p.prices
                ]

                products.append(
                    ProductType(
                        id=p.id,
                        title=p.title,
                        image=p.image_url,
                        is_liked=p.is_liked,
                        prices=prices,
                        is_cheapest=p.is_cheapest,
                        count=0,
                        unit=p.unit,
                        price=p.min_price,
                    )
                )

            suggestions.append(
                ChatResponseSuggestionType(name=group.name, products=products)
            )

        return ChatResponseType(text=response.text, suggestions=suggestions)