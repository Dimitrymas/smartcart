"""Product service for business logic."""
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product
from app.repositories.product_repository import ProductRepository
from app.repositories.product_like_repository import ProductLikeRepository
from app.utils.observability import get_logger

log = get_logger()


class ProductService:
    """Service for product operations.

    All methods return ORM models, not dicts. Conversion to dict
    happens in ai_tools.py or GraphQL types.
    """

    @staticmethod
    async def search(
        session: AsyncSession, query: str, limit: int = 10
    ) -> list[Product]:
        """Search products by name. Returns list of Product models."""
        products = await ProductRepository.search_by_name(session, query, limit)
        log.info("product_service.search", query=query, results_count=len(products))
        return products

    @staticmethod
    async def get_by_category_id(
        session: AsyncSession, category_id: str, limit: int = 20
    ) -> list[Product]:
        """Get products by category ID. Returns list of Product models."""
        products = await ProductRepository.get_by_category_id(session, category_id, limit)
        log.info(
            "product_service.get_by_category_id",
            category_id=category_id,
            results_count=len(products),
        )
        return products

    @staticmethod
    async def get_by_id(session: AsyncSession, product_id: str) -> Optional[Product]:
        """Get product by ID. Returns Product model or None."""
        return await ProductRepository.get_by_id(session, product_id)

    @staticmethod
    async def set_liked(
        session: AsyncSession,
        product_id: str,
        user_id: str,
        is_liked: bool,
    ) -> None:
        """
        Set product like status for user.

        Args:
            session: Database session
            product_id: Product UUID
            user_id: User UUID
            is_liked: True to like, False to unlike
        """
        await ProductLikeRepository.set_liked(session, user_id, product_id, is_liked)
        log.info(
            "product_service.like_changed",
            product_id=product_id,
            user_id=user_id,
            is_liked=is_liked,
        )

    @staticmethod
    async def get_similar_products(
        session: AsyncSession,
        product_id: str,
        limit: int = 10,
    ) -> list[Product]:
        """
        Get similar products from same subcategory.

        Args:
            session: Database session
            product_id: Source product UUID
            limit: Max products to return

        Returns:
            List of similar products
        """
        products = await ProductRepository.get_similar_by_subcategory(
            session, product_id, limit
        )
        log.info(
            "product_service.get_similar",
            product_id=product_id,
            results_count=len(products),
        )
        return products
