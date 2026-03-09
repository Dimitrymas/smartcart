"""Pricing service for cart strategy calculations."""
from dataclasses import dataclass
from decimal import Decimal
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.pricing import PriceOffer, StoreSku
from app.models.shopping import ShoppingListItem
from app.repositories.pricing_repository import StoreSkuRepository, PriceOfferRepository
from app.repositories.shopping_list_repository import ShoppingListRepository
from app.utils.observability import get_logger

log = get_logger()


@dataclass
class ProductPrice:
    """Price info for a product in a specific store."""
    product_id: str
    product_name: str
    chain_id: str
    chain_name: str
    store_sku_id: str
    price_offer_id: str
    regular_price: Optional[Decimal]
    discount_price: Optional[Decimal]
    unit_price: Optional[Decimal]
    raw_name: str  # Store's product name

    @property
    def effective_price(self) -> Decimal:
        """Get the actual price to pay (discount if available, else regular)."""
        if self.discount_price is not None:
            return self.discount_price
        return self.regular_price or Decimal("0")


@dataclass
class CartItemPrices:
    """All available prices for a cart item."""
    item_id: str
    product_id: Optional[str]
    product_name: str
    quantity: Decimal
    unit: Optional[str]
    prices: list[ProductPrice]  # All available prices from different stores

    @property
    def cheapest_price(self) -> Optional[ProductPrice]:
        """Get the cheapest price option."""
        if not self.prices:
            return None
        return min(self.prices, key=lambda p: p.effective_price)


@dataclass
class StrategyResult:
    """Result of a pricing strategy calculation."""
    strategy: str  # "cheapest" or "one_store"
    total_price: Decimal
    chains_involved: list[str]  # Chain names
    items: list[dict]  # Item details with selected prices
    savings_vs_max: Decimal  # How much saved vs most expensive option


@dataclass
class CartStrategies:
    """Both strategy options for a cart."""
    cheapest: StrategyResult  # Best price per item (may use multiple stores)
    one_store: dict[str, StrategyResult]  # Total per chain
    recommended_one_store: Optional[StrategyResult]  # Cheapest single-store option


class PricingService:
    """Service for pricing calculations."""

    @staticmethod
    async def get_prices_for_cart(
        session: AsyncSession, list_id: str
    ) -> list[CartItemPrices]:
        """Get all available prices for items in a shopping list."""
        # Get the shopping list with items
        shopping_list = await ShoppingListRepository.get_by_id(session, list_id)
        if not shopping_list:
            return []

        # Collect product IDs from cart items
        product_ids = [
            item.product_id for item in shopping_list.items
            if item.product_id is not None
        ]

        if not product_ids:
            return []

        # Get all store SKUs for these products
        skus = await StoreSkuRepository.get_by_product_ids(session, product_ids)
        if not skus:
            # No store SKUs linked yet
            return [
                CartItemPrices(
                    item_id=item.id,
                    product_id=item.product_id,
                    product_name=item.raw_text or "Unknown",
                    quantity=item.quantity or Decimal("1"),
                    unit=item.unit,
                    prices=[],
                )
                for item in shopping_list.items
            ]

        # Get SKU IDs
        sku_ids = [sku.id for sku in skus]

        # Get latest prices for all SKUs
        price_offers = await PriceOfferRepository.get_latest_for_skus(session, sku_ids)

        # Build a map: product_id -> list of (sku, price_offer)
        product_prices: dict[str, list[ProductPrice]] = {}
        for offer in price_offers:
            sku = offer.store_sku
            if sku.product_id is None:
                continue

            price = ProductPrice(
                product_id=sku.product_id,
                product_name=sku.raw_name,
                chain_id=sku.chain_id,
                chain_name=sku.chain.name if sku.chain else "Unknown",
                store_sku_id=sku.id,
                price_offer_id=offer.id,
                regular_price=offer.regular_price,
                discount_price=offer.discount_price,
                unit_price=offer.unit_price,
                raw_name=sku.raw_name,
            )

            if sku.product_id not in product_prices:
                product_prices[sku.product_id] = []
            product_prices[sku.product_id].append(price)

        # Build result for each cart item
        result = []
        for item in shopping_list.items:
            prices = product_prices.get(item.product_id, []) if item.product_id else []
            result.append(
                CartItemPrices(
                    item_id=item.id,
                    product_id=item.product_id,
                    product_name=item.raw_text or (item.product.canonical_name if item.product else "Unknown"),
                    quantity=item.quantity or Decimal("1"),
                    unit=item.unit,
                    prices=prices,
                )
            )

        log.info(
            "pricing_service.get_prices_for_cart",
            list_id=list_id,
            items_count=len(result),
            total_price_options=sum(len(p.prices) for p in result),
        )

        return result

    @staticmethod
    def calculate_strategies(cart_prices: list[CartItemPrices]) -> CartStrategies:
        """Calculate both pricing strategies for the cart."""
        if not cart_prices:
            empty_result = StrategyResult(
                strategy="empty",
                total_price=Decimal("0"),
                chains_involved=[],
                items=[],
                savings_vs_max=Decimal("0"),
            )
            return CartStrategies(
                cheapest=empty_result,
                one_store={},
                recommended_one_store=None,
            )

        # === STRATEGY 1: Cheapest per item ===
        cheapest_items = []
        cheapest_total = Decimal("0")
        max_total = Decimal("0")
        chains_used = set()

        for cart_item in cart_prices:
            if not cart_item.prices:
                # No prices available
                cheapest_items.append({
                    "item_id": cart_item.item_id,
                    "product_name": cart_item.product_name,
                    "quantity": float(cart_item.quantity),
                    "unit": cart_item.unit,
                    "price": None,
                    "chain": None,
                    "message": "No price available",
                })
                continue

            cheapest = cart_item.cheapest_price
            most_expensive = max(cart_item.prices, key=lambda p: p.effective_price)

            item_cost = cheapest.effective_price * cart_item.quantity
            max_item_cost = most_expensive.effective_price * cart_item.quantity

            cheapest_total += item_cost
            max_total += max_item_cost
            chains_used.add(cheapest.chain_name)

            cheapest_items.append({
                "item_id": cart_item.item_id,
                "product_name": cart_item.product_name,
                "quantity": float(cart_item.quantity),
                "unit": cart_item.unit,
                "price": float(cheapest.effective_price),
                "item_total": float(item_cost),
                "chain": cheapest.chain_name,
                "store_sku_id": cheapest.store_sku_id,
                "price_offer_id": cheapest.price_offer_id,
                "is_discount": cheapest.discount_price is not None,
            })

        cheapest_strategy = StrategyResult(
            strategy="cheapest",
            total_price=cheapest_total,
            chains_involved=list(chains_used),
            items=cheapest_items,
            savings_vs_max=max_total - cheapest_total,
        )

        # === STRATEGY 2: One store (per chain) ===
        # Collect all unique chains
        all_chains: dict[str, str] = {}  # chain_id -> chain_name
        for cart_item in cart_prices:
            for price in cart_item.prices:
                all_chains[price.chain_id] = price.chain_name

        one_store_results: dict[str, StrategyResult] = {}

        for chain_id, chain_name in all_chains.items():
            chain_total = Decimal("0")
            chain_items = []
            all_items_available = True

            for cart_item in cart_prices:
                # Find price for this chain
                chain_price = next(
                    (p for p in cart_item.prices if p.chain_id == chain_id),
                    None
                )

                if chain_price is None:
                    # Item not available in this chain
                    all_items_available = False
                    chain_items.append({
                        "item_id": cart_item.item_id,
                        "product_name": cart_item.product_name,
                        "quantity": float(cart_item.quantity),
                        "unit": cart_item.unit,
                        "price": None,
                        "chain": chain_name,
                        "message": "Not available in this store",
                    })
                    continue

                item_cost = chain_price.effective_price * cart_item.quantity
                chain_total += item_cost

                chain_items.append({
                    "item_id": cart_item.item_id,
                    "product_name": cart_item.product_name,
                    "quantity": float(cart_item.quantity),
                    "unit": cart_item.unit,
                    "price": float(chain_price.effective_price),
                    "item_total": float(item_cost),
                    "chain": chain_name,
                    "store_sku_id": chain_price.store_sku_id,
                    "price_offer_id": chain_price.price_offer_id,
                    "is_discount": chain_price.discount_price is not None,
                })

            one_store_results[chain_name] = StrategyResult(
                strategy="one_store",
                total_price=chain_total if all_items_available else Decimal("-1"),  # -1 = incomplete
                chains_involved=[chain_name],
                items=chain_items,
                savings_vs_max=max_total - chain_total if all_items_available else Decimal("0"),
            )

        # Find recommended single-store option (cheapest complete)
        complete_options = [
            r for r in one_store_results.values()
            if r.total_price >= 0
        ]
        recommended = None
        if complete_options:
            recommended = min(complete_options, key=lambda r: r.total_price)

        log.info(
            "pricing_service.calculate_strategies",
            cheapest_total=float(cheapest_total),
            chains_count=len(one_store_results),
            recommended_chain=recommended.chains_involved[0] if recommended else None,
        )

        return CartStrategies(
            cheapest=cheapest_strategy,
            one_store=one_store_results,
            recommended_one_store=recommended,
        )

    @staticmethod
    async def get_cart_strategies(
        session: AsyncSession, list_id: str
    ) -> CartStrategies:
        """Main method: get all prices and calculate strategies."""
        cart_prices = await PricingService.get_prices_for_cart(session, list_id)
        return PricingService.calculate_strategies(cart_prices)
