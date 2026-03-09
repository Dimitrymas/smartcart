import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.inputs.shopping_list_inputs import (
    AddShoppingListItemInput,
    ClearShoppingListInput,
    RemoveShoppingListItemInput,
    UpdateShoppingListItemQuantityInput,
)
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.shopping_list_type import CartSummaryType
from app.services.shopping_list_service import ShoppingListService
from app.utils.database import Database


@strawberry.type
class ShoppingListMutations:
    @strawberry.mutation(
        permission_classes=[IsAuthenticated],
        description="Add item to shopping list (quantity is always 1)",
    )
    async def add_shopping_list_item(
        self, info: Info[GQLContext, None], data: AddShoppingListItemInput
    ) -> CartSummaryType:
        ctx = get_gql_context(info)
        user_id = ctx.auth_context.user_id

        async with Database.get_session() as session:
            cart_summary = await ShoppingListService.add_item(
                session,
                user_id=user_id,
                list_id=data.list_id,
                price_offer_id=data.price_offer_id,
            )
            return CartSummaryType.from_summary(cart_summary)

    @strawberry.mutation(
        permission_classes=[IsAuthenticated],
        description="Update item quantity by delta. Item is removed if quantity becomes <= 0",
    )
    async def update_shopping_list_item_quantity(
        self, info: Info[GQLContext, None], data: UpdateShoppingListItemQuantityInput
    ) -> CartSummaryType:
        ctx = get_gql_context(info)
        user_id = ctx.auth_context.user_id

        async with Database.get_session() as session:
            cart_summary = await ShoppingListService.update_item_quantity(
                session,
                user_id=user_id,
                list_id=data.list_id,
                price_offer_id=data.price_offer_id,
                delta=data.delta,
            )
            return CartSummaryType.from_summary(cart_summary)

    @strawberry.mutation(
        permission_classes=[IsAuthenticated],
        description="Remove item from shopping list completely",
    )
    async def remove_shopping_list_item(
        self, info: Info[GQLContext, None], data: RemoveShoppingListItemInput
    ) -> CartSummaryType:
        ctx = get_gql_context(info)
        user_id = ctx.auth_context.user_id

        async with Database.get_session() as session:
            cart_summary = await ShoppingListService.remove_item(
                session,
                user_id=user_id,
                list_id=data.list_id,
                price_offer_id=data.price_offer_id,
            )
            return CartSummaryType.from_summary(cart_summary)

    @strawberry.mutation(
        permission_classes=[IsAuthenticated],
        description="Clear shopping list by removing all items",
    )
    async def clear_shopping_list(
        self, info: Info[GQLContext, None], data: ClearShoppingListInput
    ) -> CartSummaryType:
        ctx = get_gql_context(info)
        user_id = ctx.auth_context.user_id

        async with Database.get_session() as session:
            cart_summary = await ShoppingListService.clear_list(
                session,
                user_id=user_id,
                list_id=data.list_id,
            )
            return CartSummaryType.from_summary(cart_summary)
