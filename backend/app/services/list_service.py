"""List service for Kanban API operations."""
from collections import defaultdict
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.extensions.errors.shopping import (
    ShoppingListNotFoundError,
    ShoppingListAccessDeniedError,
    ShoppingListItemNotFoundError,
)
from app.graphql.types.list_types import ListType, ListProductType, ShopListType
from app.graphql.types.product_types import ProductType, ProductShopItemType, form_product_image_url
from app.models.shopping import ShoppingList
from app.repositories.pricing_repository import PriceOfferRepository, StoreSkuRepository
from app.repositories.product_like_repository import ProductLikeRepository
from app.repositories.product_repository import ProductRepository
from app.repositories.shopping_list_repository import (
    ShoppingListRepository,
    ShoppingListItemRepository,
)
from app.repositories.store_repository import StoreChainRepository
from app.utils.observability import get_logger

log = get_logger()


class ListService:
    """Service for Kanban shopping list operations."""

    @staticmethod
    async def _build_product_type(
        session: AsyncSession,
        product_id: str,
        user_id: str,
        is_cheapest: bool = False,
        count: int = 0,
    ) -> ProductType:
        """Build ProductType with prices and like status."""
        product = await ProductRepository.get_by_id(session, product_id)
        if not product:
            # Return placeholder if product not found
            return ProductType(
                id=product_id,
                title="Unknown Product",
                image=None,
                is_liked=False,
                prices=[],
                is_cheapest=is_cheapest,
                count=count,
                unit=None,
                price=0.0,
            )

        # Get like status
        is_liked = await ProductLikeRepository.is_liked(session, user_id, product_id)

        # Get all prices for this product
        prices = await ListService._get_product_prices(session, product_id)

        min_price = min((p.price for p in prices), default=0.0)

        return ProductType(
            id=product.id,
            title=product.canonical_name,
            image=form_product_image_url(product),
            is_liked=is_liked,
            prices=prices,
            is_cheapest=is_cheapest,
            count=count,
            unit=None,
            price=min_price,
        )

    @staticmethod
    async def _get_product_prices(
        session: AsyncSession,
        product_id: str,
    ) -> list[ProductShopItemType]:
        """Get all prices for a product across chains."""
        skus = await StoreSkuRepository.get_by_product_ids(session, [product_id])
        if not skus:
            return []

        sku_ids = [sku.id for sku in skus]
        offers = await PriceOfferRepository.get_latest_for_skus(session, sku_ids)

        prices = []
        for offer in offers:
            sku = offer.store_sku
            effective_price = float(
                offer.discount_price if offer.discount_price else offer.regular_price or 0
            )
            shop_name = sku.chain.name if sku.chain else "Unknown"
            prices.append(
                ProductShopItemType(
                    id=sku.id,
                    shop_id=sku.chain_id,
                    shop_name=shop_name,
                    product_id=product_id,
                    price=effective_price,
                )
            )

        return prices

    @staticmethod
    async def _get_cheapest_shop_for_product(
        session: AsyncSession,
        product_id: str,
    ) -> Optional[tuple[str, str]]:
        """Get cheapest shop for a product. Returns (shop_id, sku_id) or None."""
        prices = await ListService._get_product_prices(session, product_id)
        if not prices:
            return None

        cheapest = min(prices, key=lambda p: p.price)
        return (cheapest.shop_id, cheapest.id)

    @staticmethod
    async def _build_list_type(
        session: AsyncSession,
        shopping_list: ShoppingList,
        user_id: str,
    ) -> ListType:
        """Build ListType with items grouped by shop."""
        items = await ShoppingListItemRepository.get_items_by_list_id(
            session, shopping_list.id, load_price_offer=True
        )

        # Build ListProductType for each item
        list_products: list[ListProductType] = []
        by_shop: dict[str, list[ListProductType]] = defaultdict(list)

        for item in items:
            if not item.product_id:
                continue

            # Determine shop_id from selected_store_sku or default
            shop_id = ""
            if item.selected_store_sku:
                shop_id = item.selected_store_sku.chain_id
            elif item.selected_store_sku_id:
                sku = await StoreSkuRepository.get_by_id(session, item.selected_store_sku_id)
                if sku:
                    shop_id = sku.chain_id

            # Build product type
            product_type = await ListService._build_product_type(
                session,
                item.product_id,
                user_id,
                is_cheapest=False,
                count=int(item.quantity) if item.quantity else 1,
            )

            list_product = ListProductType(
                id=item.id,
                count=int(item.quantity) if item.quantity else 1,
                is_taken=item.checked,
                list_id=item.list_id,
                shop_id=shop_id,
                product_id=item.product_id,
                product=product_type,
            )

            list_products.append(list_product)
            if shop_id:
                by_shop[shop_id].append(list_product)

        # Calculate counters for each shop
        total_count = len(list_products)

        # Get all product IDs to check availability in each shop
        all_product_ids = [lp.product_id for lp in list_products if lp.product_id]

        # Get all SKUs for these products to calculate available_count per shop
        all_skus = await StoreSkuRepository.get_by_product_ids(session, all_product_ids)

        # Map: shop_id -> set of available product_ids
        shop_availability: dict[str, set[str]] = defaultdict(set)
        for sku in all_skus:
            if sku.product_id:
                shop_availability[sku.chain_id].add(sku.product_id)

        # Build ShopListType for each shop
        shop_lists: list[ShopListType] = []
        for shop_id, shop_items in by_shop.items():
            chain = await StoreChainRepository.get_by_id(session, shop_id)

            # selected_count = items currently selected from this shop
            selected_count = len(shop_items)

            # available_count = how many products from total list are available in this shop
            available_ids = shop_availability.get(shop_id, set())
            available_count = len([p for p in all_product_ids if p in available_ids])

            shop_lists.append(
                ShopListType(
                    shop_id=shop_id,
                    name=chain.name if chain else "Unknown",
                    items=shop_items,
                    selected_count=selected_count,
                    total_count=total_count,
                    available_count=available_count,
                )
            )

        return ListType(
            chat_id=shopping_list.thread_id or shopping_list.id,
            total=list_products,
            by_shop=shop_lists,
        )

    @staticmethod
    async def get_list_by_chat(
        session: AsyncSession,
        chat_id: str,
        user_id: str,
    ) -> ListType:
        """Get shopping list for a chat."""
        # In new API, chat_id = list_id = thread_id
        shopping_list = await ShoppingListRepository.get_by_thread_id(session, chat_id)
        if not shopping_list:
            # Return empty list
            return ListType(chat_id=chat_id, total=[], by_shop=[])

        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        return await ListService._build_list_type(session, shopping_list, user_id)

    @staticmethod
    async def add_product(
        session: AsyncSession,
        chat_id: str,
        product_id: str,
        user_id: str,
    ) -> ListType:
        """Add product to list (auto-select cheapest shop)."""
        # Get or create list for this chat
        shopping_list = await ShoppingListRepository.get_by_thread_id(session, chat_id)
        if not shopping_list:
            shopping_list = await ShoppingListRepository.create(
                session,
                user_id=user_id,
                title="Shopping List",
                thread_id=chat_id,
            )

        if shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        # Find cheapest shop
        cheapest = await ListService._get_cheapest_shop_for_product(session, product_id)
        store_sku_id = cheapest[1] if cheapest else None

        # Create item
        await ShoppingListItemRepository.create(
            session,
            list_id=shopping_list.id,
            product_id=product_id,
            store_sku_id=store_sku_id,
            quantity=1,
        )

        log.info(
            "list.product_added",
            chat_id=chat_id,
            product_id=product_id,
            shop_id=cheapest[0] if cheapest else None,
        )

        return await ListService._build_list_type(session, shopping_list, user_id)

    @staticmethod
    async def change_product(
        session: AsyncSession,
        list_product_id: str,
        user_id: str,
        new_shop_id: Optional[str] = None,
        new_product_id: Optional[str] = None,
    ) -> ListType:
        """Change shop or product for list item."""
        item = await ShoppingListItemRepository.get_by_id(session, list_product_id)
        if not item:
            raise ShoppingListItemNotFoundError()

        shopping_list = await ShoppingListRepository.get_by_id(session, item.list_id)
        if not shopping_list or shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        # Change shop
        if new_shop_id:
            # Find SKU for this product in new shop
            product_id = new_product_id or item.product_id
            if product_id:
                skus = await StoreSkuRepository.get_by_product_ids(session, [product_id])
                new_sku = next((s for s in skus if s.chain_id == new_shop_id), None)
                if new_sku:
                    item.selected_store_sku_id = new_sku.id
                    await session.flush()

        # Change product
        if new_product_id:
            item.product_id = new_product_id
            # Update SKU for new product if shop was specified
            if new_shop_id:
                skus = await StoreSkuRepository.get_by_product_ids(session, [new_product_id])
                new_sku = next((s for s in skus if s.chain_id == new_shop_id), None)
                if new_sku:
                    item.selected_store_sku_id = new_sku.id
            await session.flush()

        log.info(
            "list.product_changed",
            item_id=list_product_id,
            new_shop_id=new_shop_id,
            new_product_id=new_product_id,
        )

        return await ListService._build_list_type(session, shopping_list, user_id)

    @staticmethod
    async def remove_product(
        session: AsyncSession,
        list_product_id: str,
        user_id: str,
    ) -> ListType:
        """Remove product from list."""
        item = await ShoppingListItemRepository.get_by_id(session, list_product_id)
        if not item:
            raise ShoppingListItemNotFoundError()

        shopping_list = await ShoppingListRepository.get_by_id(session, item.list_id)
        if not shopping_list or shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        await ShoppingListItemRepository.delete_by_id(session, list_product_id)

        log.info("list.product_removed", item_id=list_product_id)

        return await ListService._build_list_type(session, shopping_list, user_id)

    @staticmethod
    async def change_count(
        session: AsyncSession,
        list_product_id: str,
        delta: int,
        user_id: str,
    ) -> ListType:
        """Change product count by delta."""
        item = await ShoppingListItemRepository.get_by_id(session, list_product_id)
        if not item:
            raise ShoppingListItemNotFoundError()

        shopping_list = await ShoppingListRepository.get_by_id(session, item.list_id)
        if not shopping_list or shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        current_count = int(item.quantity) if item.quantity else 1
        new_count = max(0, current_count + delta)

        if new_count <= 0:
            await ShoppingListItemRepository.delete_by_id(session, list_product_id)
            log.info("list.product_removed", item_id=list_product_id, reason="count_zero")
        else:
            item.quantity = new_count
            await session.flush()
            log.info(
                "list.count_changed",
                item_id=list_product_id,
                old_count=current_count,
                new_count=new_count,
            )

        return await ListService._build_list_type(session, shopping_list, user_id)

    @staticmethod
    async def change_is_taken(
        session: AsyncSession,
        list_product_id: str,
        is_taken: bool,
        user_id: str,
    ) -> ListType:
        """Mark product as taken/not taken."""
        item = await ShoppingListItemRepository.get_by_id(session, list_product_id)
        if not item:
            raise ShoppingListItemNotFoundError()

        shopping_list = await ShoppingListRepository.get_by_id(session, item.list_id)
        if not shopping_list or shopping_list.user_id != user_id:
            raise ShoppingListAccessDeniedError()

        item.checked = is_taken
        await session.flush()

        log.info("list.is_taken_changed", item_id=list_product_id, is_taken=is_taken)

        return await ListService._build_list_type(session, shopping_list, user_id)
