"""GraphQL mutations for shopping list operations."""
import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.inputs.list_inputs import AddProductInListInput, ChangeProductInput
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.list_types import ListType
from app.services.list_service import ListService
from app.utils.database import Database


@strawberry.type
class ListMutations:
    @strawberry.mutation(
        description="Add product to list (auto-selects cheapest shop)",
        permission_classes=[IsAuthenticated],
    )
    async def add_product_in_list(
        self,
        info: Info[GQLContext, None],
        data: AddProductInListInput,
    ) -> ListType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ListService.add_product(
                session,
                chat_id=data.chat_id,
                product_id=data.product_id,
                user_id=ctx.auth_context.user_id,
            )

    @strawberry.mutation(
        description="Change product shop or replace with another product",
        permission_classes=[IsAuthenticated],
    )
    async def change_product_in_list(
        self,
        info: Info[GQLContext, None],
        data: ChangeProductInput,
    ) -> ListType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ListService.change_product(
                session,
                list_product_id=data.list_product_id,
                new_shop_id=data.new_shop_id,
                new_product_id=data.new_product_id,
                user_id=ctx.auth_context.user_id,
            )

    @strawberry.mutation(
        description="Remove product from list",
        permission_classes=[IsAuthenticated],
    )
    async def remove_product_from_list(
        self,
        info: Info[GQLContext, None],
        list_product_id: str,
    ) -> ListType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ListService.remove_product(
                session,
                list_product_id=list_product_id,
                user_id=ctx.auth_context.user_id,
            )

    @strawberry.mutation(
        description="Change product count by delta",
        permission_classes=[IsAuthenticated],
    )
    async def change_product_count_in_list(
        self,
        info: Info[GQLContext, None],
        list_product_id: str,
        delta: int,
    ) -> ListType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ListService.change_count(
                session,
                list_product_id=list_product_id,
                delta=delta,
                user_id=ctx.auth_context.user_id,
            )

    @strawberry.mutation(
        description="Mark product as taken/not taken",
        permission_classes=[IsAuthenticated],
    )
    async def change_product_is_taken(
        self,
        info: Info[GQLContext, None],
        list_product_id: str,
        is_taken: bool,
    ) -> ListType:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            return await ListService.change_is_taken(
                session,
                list_product_id=list_product_id,
                is_taken=is_taken,
                user_id=ctx.auth_context.user_id,
            )
