"""Repository for shopping list operations."""
from decimal import Decimal
from typing import Optional

from sqlalchemy import delete, select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.shopping import ShoppingList, ShoppingListItem
from app.models.pricing import StoreSku


class ShoppingListRepository:
    """Repository for ShoppingList CRUD operations."""

    @staticmethod
    async def get_by_id(
        session: AsyncSession, list_id: str, load_items: bool = False
    ) -> Optional[ShoppingList]:
        """
        Get shopping list by ID.

        Args:
            session: Database session
            list_id: Shopping list UUID
            load_items: Whether to eagerly load items

        Returns:
            ShoppingList or None if not found
        """
        query = select(ShoppingList).where(ShoppingList.id == list_id)
        if load_items:
            # Load items and their products used in feature branch
            query = query.options(selectinload(ShoppingList.items))
        result = await session.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_user_id(
        session: AsyncSession, user_id: str, load_items: bool = False
    ) -> list[ShoppingList]:
        """
        Get all shopping lists for a user.

        Args:
            session: Database session
            user_id: User UUID
            load_items: Whether to eagerly load items
        """
        query = select(ShoppingList).where(ShoppingList.user_id == user_id).order_by(
            ShoppingList.created_at.desc()
        )
        if load_items:
            query = query.options(selectinload(ShoppingList.items))
        result = await session.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def get_user_lists(
        session: AsyncSession, user_id: str, limit: int = 50
    ) -> list[ShoppingList]:
        """Get all shopping lists for a user (alias/variant)."""
        result = await session.execute(
            select(ShoppingList)
            .where(ShoppingList.user_id == user_id)
            .order_by(ShoppingList.created_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_active_list(
        session: AsyncSession, user_id: str, thread_id: Optional[str] = None
    ) -> Optional[ShoppingList]:
        """Get the most recent active list for user (optionally by thread)."""
        query = (
            select(ShoppingList)
            .options(
                selectinload(ShoppingList.items).selectinload(ShoppingListItem.product)
            )
            .where(ShoppingList.user_id == user_id)
        )
        if thread_id:
            query = query.where(ShoppingList.thread_id == thread_id)
        query = query.order_by(ShoppingList.created_at.desc()).limit(1)
        result = await session.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        user_id: str,
        title: str,
        thread_id: Optional[str] = None,
    ) -> ShoppingList:
        """
        Create a new shopping list.

        Args:
            session: Database session
            user_id: Owner user UUID
            title: List title
            thread_id: Optional chat thread UUID

        Returns:
            Created shopping list
        """
        shopping_list = ShoppingList(
            user_id=user_id,
            title=title,
            thread_id=thread_id,
        )
        session.add(shopping_list)
        await session.flush()
        return shopping_list

    @staticmethod
    async def create_with_id(
        session: AsyncSession,
        list_id: str,
        user_id: str,
        title: str,
        thread_id: Optional[str] = None,
    ) -> ShoppingList:
        """
        Create a new shopping list with a specific ID.

        Used for Kanban API where list_id = chat_id.

        Args:
            session: Database session
            list_id: Specific UUID to use
            user_id: Owner user UUID
            title: List title
            thread_id: Optional chat thread UUID

        Returns:
            Created shopping list
        """
        shopping_list = ShoppingList(
            id=list_id,
            user_id=user_id,
            title=title,
            thread_id=thread_id,
        )
        session.add(shopping_list)
        await session.flush()
        return shopping_list

    @staticmethod
    async def get_by_thread_id(
        session: AsyncSession,
        thread_id: str,
        load_items: bool = True,
    ) -> Optional[ShoppingList]:
        """
        Get shopping list by thread/chat ID.

        Args:
            session: Database session
            thread_id: Chat thread UUID (= list ID in Kanban API)
            load_items: Whether to eagerly load items

        Returns:
            ShoppingList or None if not found
        """
        query = select(ShoppingList).where(ShoppingList.thread_id == thread_id)
        if load_items:
            query = query.options(
                selectinload(ShoppingList.items).selectinload(ShoppingListItem.product)
            )
        result = await session.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def delete(session: AsyncSession, list_id: str) -> bool:
        """Delete a shopping list and all its items."""
        result = await session.execute(
            delete(ShoppingList).where(ShoppingList.id == list_id)
        )
        return result.rowcount > 0

    @staticmethod
    async def get_chain_ids_for_list(
        session: AsyncSession,
        list_id: str,
    ) -> list[str]:
        """
        Get all chain IDs where products from shopping list are available.

        ShoppingListItem.product_id -> StoreSku.product_id -> chain_id

        Args:
            session: Database session
            list_id: Shopping list UUID

        Returns:
            List of unique chain IDs
        """
        stmt = (
            select(StoreSku.chain_id)
            .distinct()
            .join(ShoppingListItem, ShoppingListItem.product_id == StoreSku.product_id)
            .where(ShoppingListItem.list_id == list_id)
            .where(ShoppingListItem.product_id.isnot(None))
            .where(StoreSku.is_active == True)
        )

        result = await session.execute(stmt)
        return [row[0] for row in result.all()]


class ShoppingListItemRepository:
    """Repository for ShoppingListItem CRUD operations."""

    @staticmethod
    async def get_by_id(
        session: AsyncSession, item_id: str
    ) -> Optional[ShoppingListItem]:
        """
        Get shopping list item by ID.
        """
        result = await session.execute(
            select(ShoppingListItem)
            .options(selectinload(ShoppingListItem.product))
            .where(ShoppingListItem.id == item_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_items_by_list_id(
        session: AsyncSession, list_id: str, load_price_offer: bool = False
    ) -> list[ShoppingListItem]:
        """
        Get all items in a shopping list.
        """
        query = (
            select(ShoppingListItem)
            .where(ShoppingListItem.list_id == list_id)
            .order_by(ShoppingListItem.position)
        )
        if load_price_offer:
            query = query.options(selectinload(ShoppingListItem.selected_price_offer))

        # Always pre-load product and selected_store_sku
        query = query.options(
            selectinload(ShoppingListItem.product),
            selectinload(ShoppingListItem.selected_store_sku),
        )

        result = await session.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def count_items(session: AsyncSession, list_id: str) -> int:
        """Count items in a shopping list."""
        result = await session.execute(
            select(func.count(ShoppingListItem.id)).where(
                ShoppingListItem.list_id == list_id
            )
        )
        return result.scalar_one()

    @staticmethod
    async def get_by_list_and_product(
        session: AsyncSession, list_id: str, product_id: str
    ) -> Optional[ShoppingListItem]:
        """
        Get shopping list item by list ID and product ID.

        Args:
            session: Database session
            list_id: Shopping list UUID
            product_id: Product UUID

        Returns:
            ShoppingListItem or None if not found
        """
        result = await session.execute(
            select(ShoppingListItem)
            .options(selectinload(ShoppingListItem.product))
            .where(
                ShoppingListItem.list_id == list_id,
                ShoppingListItem.product_id == product_id,
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_price_offer(
        session: AsyncSession, list_id: str, price_offer_id: str
    ) -> Optional[ShoppingListItem]:
        """
        Get shopping list item by price offer ID.

        Args:
            session: Database session
            list_id: Shopping list UUID
            price_offer_id: Price offer UUID

        Returns:
            ShoppingListItem or None if not found
        """
        result = await session.execute(
            select(ShoppingListItem).where(
                ShoppingListItem.list_id == list_id,
                ShoppingListItem.selected_price_offer_id == price_offer_id,
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_max_position(session: AsyncSession, list_id: str) -> int:
        """
        Get the maximum position value in a shopping list.
        """
        result = await session.execute(
            select(func.coalesce(func.max(ShoppingListItem.position), 0)).where(
                ShoppingListItem.list_id == list_id
            )
        )
        return result.scalar_one()

    @staticmethod
    async def create(
        session: AsyncSession,
        list_id: str,
        # Unified arguments from HEAD and Feature branch
        product_id: Optional[str] = None,
        raw_text: Optional[str] = None,
        quantity: Optional[Decimal] = None,
        unit: Optional[str] = None,
        position: Optional[int] = None,
        # Store specific fields
        store_sku_id: Optional[str] = None,
        price_offer_id: Optional[str] = None,
    ) -> ShoppingListItem:
        """
        Create a new shopping list item.
        Supports both generic items (AI) and specific store SKUs (E-commerce).
        """
        item = ShoppingListItem(
            list_id=list_id,
            product_id=product_id,
            raw_text=raw_text,
            quantity=quantity,
            unit=unit,
            position=position,
            selected_store_sku_id=store_sku_id,
            selected_price_offer_id=price_offer_id,
        )
        session.add(item)
        await session.flush()
        return item

    @staticmethod
    async def update(
        session: AsyncSession,
        item_id: str,
        quantity: Optional[Decimal] = None,
        unit: Optional[str] = None
    ) -> Optional[ShoppingListItem]:
        """Update item quantity/unit."""
        item = await ShoppingListItemRepository.get_by_id(session, item_id)
        if item:
            if quantity is not None:
                item.quantity = quantity
            if unit is not None:
                item.unit = unit
            await session.flush()
        return item

    @staticmethod
    async def update_quantity(
        session: AsyncSession, item: ShoppingListItem, quantity: Decimal
    ) -> ShoppingListItem:
        """Update item quantity (HEAD compatibility)."""
        item.quantity = quantity
        await session.flush()
        return item

    @staticmethod
    async def delete(session: AsyncSession, item: ShoppingListItem) -> None:
        """Delete a shopping list item (HEAD style)."""
        await session.delete(item)
        await session.flush()

    @staticmethod
    async def delete_all_by_list_id(session: AsyncSession, list_id: str) -> int:
        """
        Delete all items from a shopping list.

        Args:
            session: Database session
            list_id: Shopping list UUID

        Returns:
            Number of deleted items
        """
        result = await session.execute(
            delete(ShoppingListItem).where(ShoppingListItem.list_id == list_id)
        )
        await session.flush()
        return result.rowcount

    @staticmethod
    async def delete_by_id(session: AsyncSession, item_id: str) -> bool:
        """Delete a shopping list item by ID (Feature branch style)."""
        result = await session.execute(
            delete(ShoppingListItem).where(ShoppingListItem.id == item_id)
        )
        return result.rowcount > 0

    @staticmethod
    async def update_checked(
        session: AsyncSession, item_id: str, checked: bool
    ) -> Optional[ShoppingListItem]:
        """Toggle checked status of an item."""
        item = await ShoppingListItemRepository.get_by_id(session, item_id)
        if item:
            item.checked = checked
            await session.flush()
        return item
