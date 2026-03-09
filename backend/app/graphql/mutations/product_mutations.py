"""GraphQL mutations for product operations."""
import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.services.product_service import ProductService
from app.utils.database import Database


@strawberry.type
class ProductMutations:
    @strawberry.mutation(
        description="Like or unlike a product",
        permission_classes=[IsAuthenticated],
    )
    async def change_product_is_liked(
        self,
        info: Info[GQLContext, None],
        product_id: str,
        is_liked: bool,
    ) -> bool:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            await ProductService.set_liked(
                session,
                product_id=product_id,
                user_id=ctx.auth_context.user_id,
                is_liked=is_liked,
            )
            return True
