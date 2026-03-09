"""GraphQL queries for shopping list operations."""
import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.list_types import ListType
from app.services.list_service import ListService
from app.utils.database import Database


@strawberry.type
class ListQueries:
    @strawberry.field(
        description="Get shopping list for a chat",
        permission_classes=[IsAuthenticated],
    )
    async def list_by_chat(
        self,
        info: Info[GQLContext, None],
        chat_id: str,
    ) -> ListType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ListService.get_list_by_chat(
                session,
                chat_id=chat_id,
                user_id=ctx.auth_context.user_id,
            )
