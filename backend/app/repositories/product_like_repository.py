"""Repository for product likes operations."""
from datetime import datetime, UTC

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import ProductLike


class ProductLikeRepository:
    """Repository for ProductLike CRUD operations."""

    @staticmethod
    async def is_liked(
        session: AsyncSession,
        user_id: str,
        product_id: str,
    ) -> bool:
        """Check if user has liked a product."""
        result = await session.execute(
            select(ProductLike).where(
                ProductLike.user_id == user_id,
                ProductLike.product_id == product_id,
            )
        )
        return result.scalar_one_or_none() is not None

    @staticmethod
    async def get_liked_product_ids(
        session: AsyncSession,
        user_id: str,
    ) -> list[str]:
        """Get all product IDs liked by user."""
        result = await session.execute(
            select(ProductLike.product_id).where(ProductLike.user_id == user_id)
        )
        return list(result.scalars().all())

    @staticmethod
    async def set_liked(
        session: AsyncSession,
        user_id: str,
        product_id: str,
        is_liked: bool,
    ) -> None:
        """Set or remove like for a product."""
        if is_liked:
            # Check if already liked
            existing = await ProductLikeRepository.is_liked(session, user_id, product_id)
            if not existing:
                like = ProductLike(
                    user_id=user_id,
                    product_id=product_id,
                    created_at=datetime.now(UTC),
                )
                session.add(like)
                await session.flush()
        else:
            # Remove like
            await session.execute(
                delete(ProductLike).where(
                    ProductLike.user_id == user_id,
                    ProductLike.product_id == product_id,
                )
            )
            await session.flush()

    @staticmethod
    async def get_liked_ids_from_list(
        session: AsyncSession,
        user_id: str,
        product_ids: list[str],
    ) -> set[str]:
        """Get which products from list are liked by user."""
        if not product_ids:
            return set()
        result = await session.execute(
            select(ProductLike.product_id).where(
                ProductLike.user_id == user_id,
                ProductLike.product_id.in_(product_ids),
            )
        )
        return set(result.scalars().all())
