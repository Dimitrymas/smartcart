"""GraphQL types for products with prices and likes."""
from __future__ import annotations

import hashlib
from typing import Optional, TYPE_CHECKING

import strawberry

from app.utils import MinioFolder, MinioService

if TYPE_CHECKING:
    from app.models.product import Product


def form_product_image_url(product: Product) -> Optional[str]:
    """
    Form product image URL from first EAN barcode.

    Args:
        product: Product with eans relationship loaded

    Returns:
        MinIO public URL or None if no EAN
    """
    if not product.eans:
        return None
    barcode = product.eans[0].ean
    filename = hashlib.sha256(barcode.encode()).hexdigest() + "?w=210&h=210&fit=crop&auto=format,compress"
    return MinioService.form_link(MinioFolder.PRODUCTS, filename)


@strawberry.type(description="Product price in a specific store chain")
class ProductShopItemType:
    id: str = strawberry.field(description="Store SKU ID")
    shop_id: str = strawberry.field(description="Store chain ID")
    shop_name: str = strawberry.field(description="Store chain name (Lidl, Maxi, etc.)")
    product_id: str = strawberry.field(description="Product ID")
    price: float = strawberry.field(description="Effective price (discount or regular)")


@strawberry.type(description="Product with prices and user data")
class ProductType:
    id: str = strawberry.field(description="Product UUID")
    title: str = strawberry.field(description="Product name")
    image: Optional[str] = strawberry.field(description="Image URL")
    is_liked: bool = strawberry.field(description="Whether user liked this product")
    prices: list[ProductShopItemType] = strawberry.field(
        description="Prices across all store chains"
    )
    is_cheapest: bool = strawberry.field(
        description="Flag indicating this is the cheapest option in context"
    )
    count: int = strawberry.field(description="Quantity added to cart")
    unit: Optional[str] = strawberry.field(description="Unit of measurement (kg, g, l)")
    price: float = strawberry.field(description="Minimum price across all chains")

    @classmethod
    def from_product(
        cls,
        product: Product,
        prices: list[ProductShopItemType],
        is_liked: bool = False,
        is_cheapest: bool = False,
        count: int = 0,
    ) -> ProductType:
        """Create ProductType from Product model."""
        min_price = min((p.price for p in prices), default=0.0)

        return cls(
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
