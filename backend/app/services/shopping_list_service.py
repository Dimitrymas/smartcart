"""Shopping list service for business logic."""
from decimal import Decimal
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.extensions.errors.shopping import (
    ShoppingListNotFoundError,
    ShoppingListAccessDeniedError,
    PriceOfferNotFoundError,
    ShoppingListItemNotFoundError,
)
from app.graphql.types.shopping_list_type import CartSummary
from app.models.shopping import ShoppingList, ShoppingListItem
from app.repositories.price_offer_repository import PriceOfferRepository
from app.repositories.product_repository import ProductRepository
from app.repositories.shopping_list_repository import (
    ShoppingListRepository,
    ShoppingListItemRepository,
)
from app.utils.observability import get_logger

log = get_logger()


class ShoppingListService:
    """Service for shopping list operations."""

    @staticmethod
    async def create_list(
        session: AsyncSession,
        user_id: str,
        title: str,
        thread_id: Optional[str] = None,
    ) -> ShoppingList:
        """Create a new shopping list."""
        shopping_list = await ShoppingListRepository.create(
            session, user_id=user_id, title=title, thread_id=thread_id
        )
        log.info("shopping_list.created", list_id=shopping_list.id, user_id=user_id)
        return shopping_list

    @staticmethod
    async def get_or_create_list(
        session: AsyncSession,
        user_id: str,
        thread_id: Optional[str] = None,
        title: str = "Shopping List",
    ) -> ShoppingList:
        """Get active list or create new one (AI helper)."""
        existing = await ShoppingListRepository.get_active_list(
            session, user_id, thread_id
        )
        if existing:
            return existing

        return await ShoppingListService.create_list(
            session, user_id, title, thread_id
        )

    @staticmethod
    async def get_list(
        session: AsyncSession,
        list_id: str,
        user_id: str,
        load_items: bool = False,
    ) -> ShoppingList:
        """Get shopping list by ID with access check."""
        shopping_list = await ShoppingListRepository.get_by_id(
            session, list_id, load_items=load_items
        )
        if not shopping_list:
            raise ShoppingListNotFoundError()
        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()
        return shopping_list

    @staticmethod
    async def get_cart(
        session: AsyncSession, user_id: str, thread_id: Optional[str] = None
    ) -> Optional[ShoppingList]:
        """Get user's cart/shopping list with items (AI helper)."""
        return await ShoppingListRepository.get_active_list(session, user_id, thread_id)

    @staticmethod
    async def get_user_lists(
        session: AsyncSession, user_id: str, load_items: bool = False
    ) -> list[ShoppingList]:
        """Get all shopping lists for a user."""
        return await ShoppingListRepository.get_by_user_id(
            session, user_id, load_items=load_items
        )

    @staticmethod
    async def _calculate_cart_summary(
        session: AsyncSession, list_id: str
    ) -> CartSummary:
        """Calculate cart summary (items count and total amount)."""
        items = await ShoppingListItemRepository.get_items_by_list_id(
            session, list_id, load_price_offer=True
        )

        if not items:
            return CartSummary(items_count=0, total_amount=Decimal("0"))

        total = Decimal("0")
        for item in items:
            if item.selected_price_offer:
                price = (
                    item.selected_price_offer.discount_price
                    or item.selected_price_offer.regular_price
                    or Decimal("0")
                )
                quantity = item.quantity or Decimal("1")
                total += price * quantity

        return CartSummary(items_count=len(items), total_amount=total)

    # =========================================================================
    # Strict Flow (E-commerce): uses list_id + price_offer_id
    # =========================================================================

    @staticmethod
    async def add_item(
        session: AsyncSession,
        user_id: str,
        list_id: str,
        price_offer_id: str,
    ) -> CartSummary:
        """
        Add offer item to shopping list (Strict Flow).
        Returns CartSummary.
        """
        shopping_list = await ShoppingListRepository.get_by_id(session, list_id)
        if not shopping_list:
            raise ShoppingListNotFoundError()
        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        price_offer = await PriceOfferRepository.get_by_id(
            session, price_offer_id, load_sku=True
        )
        if not price_offer:
            raise PriceOfferNotFoundError()

        max_position = await ShoppingListItemRepository.get_max_position(session, list_id)
        position = max_position + 1

        item = await ShoppingListItemRepository.create(
            session,
            list_id=list_id,
            product_id=price_offer.store_sku.product_id if price_offer.store_sku else None,
            store_sku_id=price_offer.store_sku_id,
            price_offer_id=price_offer_id,
            quantity=Decimal("1"),
            position=position,
        )
        log.info(
            "shopping_list.item_added",
            list_id=list_id,
            item_id=item.id,
            price_offer_id=price_offer_id,
        )

        return await ShoppingListService._calculate_cart_summary(session, list_id)

    @staticmethod
    async def update_item_quantity(
        session: AsyncSession,
        user_id: str,
        list_id: str,
        price_offer_id: str,
        delta: int,
    ) -> CartSummary:
        """
        Update item quantity by delta (Strict Flow).
        Removes item if quantity becomes <= 0.
        """
        shopping_list = await ShoppingListRepository.get_by_id(session, list_id)
        if not shopping_list:
            raise ShoppingListNotFoundError()
        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        item = await ShoppingListItemRepository.get_by_price_offer(
            session, list_id, price_offer_id
        )
        if not item:
            raise ShoppingListItemNotFoundError()

        current_qty = item.quantity or Decimal("0")
        new_qty = current_qty + Decimal(str(delta))

        if new_qty <= 0:
            await ShoppingListItemRepository.delete(session, item)
            log.info(
                "shopping_list.item_removed",
                list_id=list_id,
                item_id=item.id,
                reason="quantity_zero",
            )
        else:
            await ShoppingListItemRepository.update_quantity(session, item, new_qty)
            log.info(
                "shopping_list.item_quantity_updated",
                list_id=list_id,
                item_id=item.id,
                old_quantity=str(current_qty),
                new_quantity=str(new_qty),
            )

        return await ShoppingListService._calculate_cart_summary(session, list_id)

    @staticmethod
    async def remove_item(
        session: AsyncSession,
        user_id: str,
        list_id: str,
        price_offer_id: str,
    ) -> CartSummary:
        """
        Remove item from shopping list completely (Strict Flow).
        """
        shopping_list = await ShoppingListRepository.get_by_id(session, list_id)
        if not shopping_list:
            raise ShoppingListNotFoundError()
        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        item = await ShoppingListItemRepository.get_by_price_offer(
            session, list_id, price_offer_id
        )
        if not item:
            raise ShoppingListItemNotFoundError()

        await ShoppingListItemRepository.delete(session, item)
        log.info(
            "shopping_list.item_removed",
            list_id=list_id,
            item_id=item.id,
            price_offer_id=price_offer_id,
        )

        return await ShoppingListService._calculate_cart_summary(session, list_id)

    @staticmethod
    async def clear_list(
        session: AsyncSession,
        user_id: str,
        list_id: str,
    ) -> CartSummary:
        """
        Remove all items from a shopping list (Strict Flow).

        Args:
            session: Database session
            user_id: Current user UUID (for access check)
            list_id: Shopping list UUID

        Returns:
            Cart summary after clearing (always zero items and amount)

        Raises:
            ShoppingListNotFoundError: If list not found
            ShoppingListAccessDeniedError: If user doesn't own the list
        """
        shopping_list = await ShoppingListRepository.get_by_id(session, list_id)
        if not shopping_list:
            raise ShoppingListNotFoundError()
        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        await ShoppingListItemRepository.delete_all_by_list_id(session, list_id)

        log.info(
            "shopping_list.cleared",
            list_id=list_id
        )

        return await ShoppingListService._calculate_cart_summary(session, list_id)

    # =========================================================================
    # AI Flow (Generic): uses item_id directly
    # =========================================================================

    @staticmethod
    async def add_product_to_cart(
        session: AsyncSession,
        user_id: str,
        product_id: Optional[str] = None,
        raw_text: Optional[str] = None,
        quantity: Optional[Decimal] = None,
        unit: Optional[str] = None,
        thread_id: Optional[str] = None,
    ) -> ShoppingListItem:
        """
        Add generic product/text to user's active cart (AI Flow).
        If product already exists in cart, increments quantity.
        Returns ShoppingListItem.
        """
        # Get or create cart
        cart = await ShoppingListService.get_or_create_list(session, user_id, thread_id)

        # Check if product already exists in cart
        if product_id:
            existing_item = await ShoppingListItemRepository.get_by_list_and_product(
                session, cart.id, product_id
            )
            if existing_item:
                # Increment quantity
                current_qty = existing_item.quantity or Decimal("1")
                add_qty = quantity or Decimal("1")
                existing_item.quantity = current_qty + add_qty
                if unit:
                    existing_item.unit = unit
                await session.flush()
                log.info(
                    "shopping_list.item_quantity_increased",
                    list_id=cart.id,
                    item_id=existing_item.id,
                    new_quantity=float(existing_item.quantity),
                )
                return existing_item

        # Get product info if product_id provided
        product_name = None
        if product_id:
            product = await ProductRepository.get_by_id(session, product_id)
            if product:
                product_name = product.canonical_name

        # Create new item
        item = await ShoppingListItemRepository.create(
            session,
            list_id=cart.id,
            product_id=product_id,
            raw_text=raw_text or product_name,
            quantity=quantity or Decimal("1"),
            unit=unit,
        )
        log.info("shopping_list.item_added_generic", list_id=cart.id, item_id=item.id)
        return item

    @staticmethod
    async def update_item(
        session: AsyncSession,
        user_id: str,
        item_id: str,
        quantity: Optional[Decimal] = None,
        unit: Optional[str] = None,
    ) -> ShoppingListItem:
        """Update cart item properties (AI Flow)."""
        item = await ShoppingListItemRepository.get_by_id(session, item_id)
        if not item:
            raise ShoppingListItemNotFoundError()

        # Verify ownership through list
        cart = await ShoppingListRepository.get_by_id(session, item.list_id)
        if not cart:
            raise ShoppingListNotFoundError()
        if cart.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        updated_item = await ShoppingListItemRepository.update(
            session, item_id, quantity, unit
        )
        log.info("shopping_list.item_updated", item_id=item_id, quantity=str(quantity), unit=unit)
        return updated_item if updated_item else item

    @staticmethod
    async def remove_item_by_id(
        session: AsyncSession, user_id: str, item_id: str
    ) -> bool:
        """Remove item from cart by item_id (AI Flow)."""
        item = await ShoppingListItemRepository.get_by_id(session, item_id)
        if not item:
            return False

        # Verify ownership
        cart = await ShoppingListRepository.get_by_id(session, item.list_id)
        if not cart or cart.user_id != user_id:
            return False

        deleted = await ShoppingListItemRepository.delete_by_id(session, item_id)
        log.info("shopping_list.item_removed", item_id=item_id, success=deleted)
        return deleted

    @staticmethod
    async def clear_cart(
        session: AsyncSession, user_id: str, thread_id: Optional[str] = None
    ) -> int:
        """Clear all items from user's cart (AI Flow)."""
        cart = await ShoppingListRepository.get_active_list(session, user_id, thread_id)
        if not cart:
            return 0

        count = await ShoppingListItemRepository.delete_all_by_list_id(session, cart.id)
        log.info("shopping_list.cleared", list_id=cart.id, cleared_count=count)
        return count
