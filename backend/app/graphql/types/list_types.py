"""GraphQL types for shopping lists with shop grouping."""
from __future__ import annotations

from typing import TYPE_CHECKING

import strawberry

from app.graphql.types.product_types import ProductType

if TYPE_CHECKING:
    from app.models.shopping import ShoppingListItem


@strawberry.type(description="Product item in a shopping list")
class ListProductType:
    id: str = strawberry.field(description="Shopping list item ID")
    count: int = strawberry.field(description="Quantity added")
    is_taken: bool = strawberry.field(description="Whether item is already taken/checked")
    list_id: str = strawberry.field(description="Shopping list ID")
    shop_id: str = strawberry.field(description="Selected store chain ID")
    product_id: str = strawberry.field(description="Product ID")
    product: ProductType = strawberry.field(description="Full product data")

    @classmethod
    def from_item(
        cls,
        item: ShoppingListItem,
        product: ProductType,
        shop_id: str,
    ) -> ListProductType:
        """Create from ShoppingListItem and resolved product."""
        return cls(
            id=item.id,
            count=int(item.quantity) if item.quantity else 1,
            is_taken=item.checked,
            list_id=item.list_id,
            shop_id=shop_id,
            product_id=item.product_id or "",
            product=product,
        )


@strawberry.type(description="Products grouped by store chain")
class ShopListType:
    shop_id: str = strawberry.field(description="Store chain ID")
    name: str = strawberry.field(description="Store chain name")
    items: list[ListProductType] = strawberry.field(description="Products in this store")
    selected_count: int = strawberry.field(
        description="Number of products selected from this shop (for All Shop mode: 'X of Y')"
    )
    total_count: int = strawberry.field(
        description="Total products in the shopping list"
    )
    available_count: int = strawberry.field(
        description="How many products from total list are available in this shop (for shop mode: 'X of Y')"
    )


@strawberry.type(description="Complete shopping list with grouping")
class ListType:
    chat_id: str = strawberry.field(description="Chat ID (same as list ID)")
    total: list[ListProductType] = strawberry.field(description="All items in list")
    by_shop: list[ShopListType] = strawberry.field(description="Items grouped by store chain")
