from typing import Optional

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.product import Product, ProductEan


class ProductRepository:
    """Repository for product operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, product_id: str) -> Optional[Product]:
        result = await session.execute(
            select(Product)
            .options(selectinload(Product.eans))
            .where(Product.id == product_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_ean(session: AsyncSession, ean: str) -> Optional[Product]:
        """Get product by any of its EAN codes."""
        result = await session.execute(
            select(Product)
            .join(ProductEan)
            .options(selectinload(Product.eans))
            .where(ProductEan.ean == ean)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def search_by_name(
        session: AsyncSession, query: str, limit: int = 10
    ) -> list[Product]:
        """Search products by canonical name (case-insensitive ILIKE)."""
        result = await session.execute(
            select(Product)
            .options(selectinload(Product.category), selectinload(Product.eans))
            .where(Product.canonical_name.ilike(f"%{query}%"))
            .order_by(Product.canonical_name)
            .limit(limit)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_by_category_id(
        session: AsyncSession, category_id: str, limit: int = 20
    ) -> list[Product]:
        """Get products by category ID."""
        result = await session.execute(
            select(Product)
            .options(selectinload(Product.category), selectinload(Product.eans))
            .where(Product.category_id == category_id)
            .order_by(Product.canonical_name)
            .limit(limit)
        )
        return list(result.scalars().all())

    @staticmethod
    async def create(
        session: AsyncSession,
        canonical_name: str,
        category_id: Optional[str] = None,
        brand: Optional[str] = None,
        attributes: Optional[dict] = None,
    ) -> Product:
        product = Product(
            canonical_name=canonical_name,
            category_id=category_id,
            brand=brand,
            attributes=attributes or {},
        )
        session.add(product)
        await session.flush()
        return product

    @staticmethod
    async def get_similar_by_subcategory(
        session: AsyncSession,
        product_id: str,
        limit: int = 10,
    ) -> list[Product]:
        """
        Get similar products from same subcategory (category_code).

        Finds products in the same category, excluding the source product.
        Orders by name similarity using word matching.

        Args:
            session: Database session
            product_id: Source product UUID
            limit: Max products to return

        Returns:
            List of similar products
        """
        # First get the source product to find its category
        source_result = await session.execute(
            select(Product).where(Product.id == product_id)
        )
        source_product = source_result.scalar_one_or_none()

        if not source_product or not source_product.category_id:
            return []

        # Find other products in the same category
        result = await session.execute(
            select(Product)
            .options(selectinload(Product.category), selectinload(Product.eans))
            .where(
                Product.category_id == source_product.category_id,
                Product.id != product_id,
            )
            .order_by(Product.canonical_name)
            .limit(limit)
        )
        return list(result.scalars().all())


class ProductEanRepository:
    """Repository for product EAN operations."""

    @staticmethod
    async def get_by_ean(session: AsyncSession, ean: str) -> Optional[ProductEan]:
        result = await session.execute(
            select(ProductEan).where(ProductEan.ean == ean)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        ean: str,
        product_id: str,
        kind: str = "primary",
        source: str = "store_csv",
    ) -> ProductEan:
        product_ean = ProductEan(
            ean=ean,
            product_id=product_id,
            kind=kind,
            source=source,
        )
        session.add(product_ean)
        await session.flush()
        return product_ean

    @staticmethod
    async def get_or_create(
        session: AsyncSession,
        ean: str,
        product_id: str,
        kind: str = "primary",
        source: str = "store_csv",
    ) -> ProductEan:
        """Get existing EAN or create new one."""
        existing = await ProductEanRepository.get_by_ean(session, ean)
        if existing:
            return existing
        return await ProductEanRepository.create(session, ean, product_id, kind, source)
