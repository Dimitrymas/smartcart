"""GraphQL mutations for AI chat."""
import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.inputs.ai_inputs import AiChatInput
from app.graphql.permissions import IsAuthenticated
from app.graphql.types.chat_types import AiChatResult
from app.services.ai_service import AIService
from app.utils.database import Database


@strawberry.type
class AIMutations:
    """Mutations for AI chat functionality."""

    @strawberry.mutation(
        permission_classes=[IsAuthenticated],
        description="Send a message to AI assistant and get a response",
    )
    async def ai_chat(
        self,
        info: Info[GQLContext, None],
        data: AiChatInput,
    ) -> AiChatResult:
        """
        Process a chat message with AI assistant.

        The AI can search products, get prices, and help create shopping lists.
        Messages are persisted in chat threads for conversation continuity.
        """
        ctx = get_gql_context(info)

        async with Database.get_session() as session:
            response, thread_id = await AIService.chat(
                session,
                user_id=ctx.auth_context.user_id,
                thread_id=data.thread_id,
                message=data.message,
                lat=data.lat,
                lon=data.lon,
            )

            return AiChatResult(
                message=response,
                thread_id=thread_id,
            )

