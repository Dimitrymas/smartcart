import strawberry


@strawberry.input(description="Add item to shopping list input")
class AddShoppingListItemInput:
    list_id: str = strawberry.field(description="Shopping list UUID")
    price_offer_id: str = strawberry.field(description="Price offer UUID (specific SKU + price)")


@strawberry.input(description="Update item quantity input")
class UpdateShoppingListItemQuantityInput:
    list_id: str = strawberry.field(description="Shopping list UUID")
    price_offer_id: str = strawberry.field(description="Price offer UUID")
    delta: int = strawberry.field(description="Change amount: 1 to increment, -1 to decrement")


@strawberry.input(description="Remove item from shopping list input")
class RemoveShoppingListItemInput:
    list_id: str = strawberry.field(description="Shopping list UUID")
    price_offer_id: str = strawberry.field(description="Price offer UUID")


@strawberry.input(description="Clear shopping list (remove all items) input")
class ClearShoppingListInput:
    list_id: str = strawberry.field(description="Shopping list UUID")
