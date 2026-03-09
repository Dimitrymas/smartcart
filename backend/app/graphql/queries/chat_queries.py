from typing import Optional

import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.chat_type import ChatMessageType, ChatThreadType, ChatType
from app.services.chat_service import ChatService
from app.utils.database import Database


@strawberry.type
class ChatQueries:
    @staticmethod
    def _hydrate_message(message: "ChatMessageType") -> "ChatMessageType":
        """Hydrate message suggestions from metadata if present."""
        from app.graphql.types.chat_type import ChatResponseSuggestionType
        from app.graphql.types.product_types import ProductType, ProductShopItemType

        suggestions = None
        if message.meta and "suggestions" in message.meta:
            try:
                suggestions = []
                for group_data in message.meta["suggestions"]:
                    products = []
                    for p_data in group_data.get("products", []):
                        prices = [
                            ProductShopItemType(
                                id=pr.get("sku_id"),
                                shop_id=pr.get("chain_id"),
                                shop_name=pr.get("chain_name"),
                                product_id=pr.get("product_id"),
                                price=pr.get("price"),
                            )
                            for pr in p_data.get("prices", [])
                        ]
                        
                        products.append(ProductType(
                            id=p_data.get("id"),
                            title=p_data.get("title"),
                            image=p_data.get("image_url"),
                            is_liked=p_data.get("is_liked", False),
                            prices=prices,
                            is_cheapest=p_data.get("is_cheapest", False),
                            count=0,
                            unit=p_data.get("unit"),
                            price=p_data.get("min_price", 0.0),
                        ))
                    
                    suggestions.append(ChatResponseSuggestionType(
                        name=group_data.get("name", ""),
                        products=products
                    ))
            except Exception:
                # If parsing fails, just return message without suggestions
                pass

        return ChatMessageType.from_model(message, suggestions=suggestions)

    # ===== New API =====

    @strawberry.field(
        description="Get all user's chats",
        permission_classes=[IsAuthenticated],
    )
    async def chats(
        self,
        info: Info[GQLContext, None],
    ) -> list[ChatType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            threads = await ChatService.get_user_threads(
                session,
                user_id=ctx.auth_context.user_id,
                limit=100,
                offset=0,
            )
            return [ChatType.from_model(t) for t in threads]

    @strawberry.field(
        description="Get a single chat by ID",
        permission_classes=[IsAuthenticated],
    )
    async def chat(
        self,
        info: Info[GQLContext, None],
        chat_id: str,
    ) -> Optional[ChatType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            thread = await ChatService.get_thread(
                session,
                thread_id=chat_id,
                user_id=ctx.auth_context.user_id,
            )
            return ChatType.from_model(thread) if thread else None

    @strawberry.field(
        description="Get messages from a chat with pagination",
        permission_classes=[IsAuthenticated],
    )
    async def get_chat_messages(
        self,
        info: Info[GQLContext, None],
        chat_id: str,
        limit: int = 50,
        skip: int = 0,
    ) -> list[ChatMessageType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            messages = await ChatService.get_messages(
                session,
                thread_id=chat_id,
                user_id=ctx.auth_context.user_id,
                limit=limit,
                offset=skip,
            )

            return [ChatQueries._hydrate_message(msg) for msg in messages]

    # ===== Legacy API (for backward compatibility) =====

    @strawberry.field(
        description="Get a chat thread by ID (legacy)",
        permission_classes=[IsAuthenticated],
    )
    async def chat_thread(
        self,
        info: Info[GQLContext, None],
        thread_id: str,
    ) -> Optional[ChatThreadType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            thread = await ChatService.get_thread(
                session,
                thread_id=thread_id,
                user_id=ctx.auth_context.user_id,
            )
            return ChatThreadType.from_model(thread) if thread else None

    @strawberry.field(
        description="Get messages from a chat thread (legacy)",
        permission_classes=[IsAuthenticated],
    )
    async def chat_messages(
        self,
        info: Info[GQLContext, None],
        thread_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[ChatMessageType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            messages = await ChatService.get_messages(
                session,
                thread_id=thread_id,
                user_id=ctx.auth_context.user_id,
                limit=limit,
                offset=offset,
            )
            return [ChatMessageType.from_model(msg) for msg in messages]

    @strawberry.field(
        description="List user's chat threads (legacy)",
        permission_classes=[IsAuthenticated],
    )
    async def chat_threads(
        self,
        info: Info[GQLContext, None],
        limit: int = 20,
        offset: int = 0,
    ) -> list[ChatThreadType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            threads = await ChatService.get_user_threads(
                session,
                user_id=ctx.auth_context.user_id,
                limit=limit,
                offset=offset,
            )
            return [ChatThreadType.from_model(t) for t in threads]