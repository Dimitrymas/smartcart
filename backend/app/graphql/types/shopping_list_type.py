from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from typing import Optional, TYPE_CHECKING

import strawberry

if TYPE_CHECKING:
    from app.models.shopping import ShoppingList, ShoppingListItem


@dataclass
class CartSummary:
    """Cart summary data (not a GraphQL type, used internally)."""

    items_count: int
    total_amount: Decimal


@strawberry.type(description="Shopping cart summary")
class CartSummaryType:
    items_count: int = strawberry.field(description="Number of items in cart")
    total_amount: float = strawberry.field(description="Total estimated cost")

    @classmethod
    def from_summary(cls, summary: CartSummary) -> CartSummaryType:
        return cls(
            items_count=summary.items_count,
            total_amount=float(summary.total_amount),
        )


@strawberry.type(description="Item in a shopping list")
class ShoppingListItemType:
    id: str = strawberry.field(description="Item UUID")
    list_id: str = strawberry.field(description="Shopping list UUID")
    product_id: Optional[str] = strawberry.field(description="Product UUID if matched")
    raw_text: Optional[str] = strawberry.field(description="Raw text if product not matched")
    quantity: Optional[float] = strawberry.field(description="Quantity")
    unit: Optional[str] = strawberry.field(description="Unit of measurement")
    checked: bool = strawberry.field(description="Whether item is checked off")
    position: Optional[int] = strawberry.field(description="Position in list")
    created_at: datetime = strawberry.field(description="Creation timestamp")

    @classmethod
    def from_model(cls, item: ShoppingListItem) -> ShoppingListItemType:
        return cls(
            id=item.id,
            list_id=item.list_id,
            product_id=item.product_id,
            raw_text=item.raw_text,
            quantity=float(item.quantity) if item.quantity else None,
            unit=item.unit,
            checked=item.checked,
            position=item.position,
            created_at=item.created_at,
        )


@strawberry.type(description="Shopping list (cart)")
class ShoppingListType:
    id: str = strawberry.field(description="Shopping list UUID")
    user_id: str = strawberry.field(description="Owner user UUID")
    thread_id: Optional[str] = strawberry.field(description="Chat thread UUID if created from chat")
    title: str = strawberry.field(description="List title")
    created_at: datetime = strawberry.field(description="Creation timestamp")
    items: list[ShoppingListItemType] = strawberry.field(description="Items in the list")

    @classmethod
    def from_model(
        cls, shopping_list: ShoppingList, include_items: bool = True
    ) -> ShoppingListType:
        items = []
        if include_items and shopping_list.items:
            items = [ShoppingListItemType.from_model(item) for item in shopping_list.items]

        return cls(
            id=shopping_list.id,
            user_id=shopping_list.user_id,
            thread_id=shopping_list.thread_id,
            title=shopping_list.title,
            created_at=shopping_list.created_at,
            items=items,
        )
