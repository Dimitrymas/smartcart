import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.inputs.chat_inputs import (
    CreateThreadInput,
    SendMessageInput,
    SendAiMessageInput,
)
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.chat_type import (
    ChatMessageType,
    ChatThreadType,
    AiChatResultType,
    ChatType,
    ChatResponseType,
)
from app.services.chat_service import ChatService
from app.utils.database import Database


@strawberry.type
class ChatMutations:
    # ===== New API =====

    @strawberry.mutation(
        description="Create a new chat with first message (AI generates chat name)",
        permission_classes=[IsAuthenticated],
    )
    async def create_chat(
        self,
        info: Info[GQLContext, None],
        text: str,
    ) -> ChatType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            chat = await ChatService.create_chat_with_message(
                session,
                user_id=ctx.auth_context.user_id,
                text=text,
            )
            return ChatType.from_model(chat)

    @strawberry.mutation(
        description="Send message to chat and get AI response with suggestions",
        permission_classes=[IsAuthenticated],
    )
    async def send_chat_message(
        self,
        info: Info[GQLContext, None],
        chat_id: str,
        text: str,
    ) -> ChatResponseType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ChatService.send_message_with_suggestions(
                session,
                chat_id=chat_id,
                user_id=ctx.auth_context.user_id,
                text=text,
            )

    # ===== Legacy API (for backward compatibility) =====

    @strawberry.mutation(
        description="Create a new chat thread (legacy)",
        permission_classes=[IsAuthenticated],
    )
    async def create_thread(
        self,
        info: Info[GQLContext, None],
        data: CreateThreadInput,
    ) -> ChatThreadType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            thread = await ChatService.create_thread(
                session,
                user_id=ctx.auth_context.user_id,
                title=data.title,
            )
            return ChatThreadType.from_model(thread)

    @strawberry.mutation(
        description="Send a message to a chat thread (legacy)",
        permission_classes=[IsAuthenticated],
    )
    async def send_message(
        self,
        info: Info[GQLContext, None],
        data: SendMessageInput,
    ) -> ChatMessageType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            message = await ChatService.send_message(
                session,
                thread_id=data.thread_id,
                user_id=ctx.auth_context.user_id,
                content=data.content,
            )
            return ChatMessageType.from_model(message)

    @strawberry.mutation(
        description="Delete a chat thread",
        permission_classes=[IsAuthenticated],
    )
    async def delete_thread(
        self,
        info: Info[GQLContext, None],
        thread_id: str,
    ) -> bool:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ChatService.delete_thread(
                session,
                thread_id=thread_id,
                user_id=ctx.auth_context.user_id,
            )

    @strawberry.mutation(
        description="Send message to AI assistant and get response",
        permission_classes=[IsAuthenticated],
    )
    async def send_ai_message(
        self,
        info: Info[GQLContext, None],
        data: SendAiMessageInput,
    ) -> AiChatResultType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            response, thread_id = await ChatService.send_ai_message(
                session,
                user_id=ctx.auth_context.user_id,
                content=data.content,
                thread_id=data.thread_id,
            )
            return AiChatResultType(response=response, thread_id=thread_id)