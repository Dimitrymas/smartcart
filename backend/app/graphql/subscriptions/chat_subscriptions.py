from typing import AsyncGenerator

import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.chat_type import ChatMessageType
from app.repositories.chat_repository import ChatRepository
from app.services.chat_service import ChatService
from app.services.redis_service import RedisService
from app.utils.database import Database


@strawberry.type
class ChatSubscriptions:
    @strawberry.subscription(
        description="Subscribe to new messages in a chat thread",
        permission_classes=[IsAuthenticated],
    )
    async def message_received(
        self,
        info: Info[GQLContext, None],
        thread_id: str,
    ) -> AsyncGenerator[ChatMessageType, None]:
        """
        Subscribe to new messages in a thread.

        Validates that the user has access to the thread,
        then listens for new messages via Redis pub/sub.
        """
        ctx = get_gql_context(info)

        async with Database.get_session() as session:
            await ChatService.get_thread(
                session,
                thread_id=thread_id,
                user_id=ctx.auth_context.user_id,
            )

        channel = f"chat:{thread_id}"
        pubsub = await RedisService.subscribe(channel)

        try:
            async for event in pubsub.listen():
                if event["type"] == "message":
                    message_id = event["data"]
                    if isinstance(message_id, bytes):
                        message_id = message_id.decode()

                    async with Database.get_session() as session:
                        message = await ChatRepository.get_message_by_id(
                            session, message_id
                        )
                        if message:
                            yield ChatMessageType.from_model(message)
        finally:
            await RedisService.unsubscribe(pubsub, channel)