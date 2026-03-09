"""GraphQL inputs for shopping list operations."""
from typing import Optional

import strawberry


@strawberry.input(description="Input for adding product to list")
class AddProductInListInput:
    chat_id: str = strawberry.field(description="Chat/List ID")
    product_id: str = strawberry.field(description="Product ID to add")


@strawberry.input(description="Input for changing product in list")
class ChangeProductInput:
    list_product_id: str = strawberry.field(description="Shopping list item ID")
    new_shop_id: Optional[str] = strawberry.field(
        default=None, description="New store chain ID (if changing shop)"
    )
    new_product_id: Optional[str] = strawberry.field(
        default=None, description="New product ID (if replacing product)"
    )
