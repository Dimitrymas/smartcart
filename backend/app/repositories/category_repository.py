from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.category import Category


class CategoryRepository:
    """Repository for category CRUD operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, category_id: str) -> Optional[Category]:
        """Get category by UUID."""
        result = await session.execute(
            select(Category).where(Category.id == category_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_code(session: AsyncSession, code: int) -> Optional[Category]:
        """Get category by code (for CSV import matching)."""
        result = await session.execute(
            select(Category)
            .where(Category.code == code)
            .options(selectinload(Category.children))
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_root_categories(session: AsyncSession) -> list[Category]:
        """Get all root categories (depth=0, no parent) with children eagerly loaded."""
        result = await session.execute(
            select(Category)
            .where(Category.parent_id.is_(None))
            .options(selectinload(Category.children))
            .order_by(Category.sort_order, Category.name)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_children(session: AsyncSession, parent_id: str) -> list[Category]:
        """Get direct children of a category with their children eagerly loaded."""
        result = await session.execute(
            select(Category)
            .where(Category.parent_id == parent_id)
            .options(selectinload(Category.children))
            .order_by(Category.sort_order, Category.name)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_all(session: AsyncSession) -> list[Category]:
        """Get all categories ordered by depth and name."""
        result = await session.execute(
            select(Category).order_by(Category.depth, Category.sort_order, Category.name)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_with_children(session: AsyncSession, category_id: str) -> Optional[Category]:
        """Get category with eager-loaded children."""
        result = await session.execute(
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.children))
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        code: int,
        name: str,
        parent_id: Optional[str] = None,
        depth: int = 0,
        sort_order: int = 0,
    ) -> Category:
        """Create new category."""
        category = Category(
            code=code,
            name=name,
            parent_id=parent_id,
            depth=depth,
            sort_order=sort_order,
        )
        session.add(category)
        await session.flush()
        return category

    @staticmethod
    async def upsert_by_code(
        session: AsyncSession,
        code: int,
        name: str,
        parent_id: Optional[str] = None,
        depth: int = 0,
    ) -> Category:
        """Create or update category by code (for CSV import)."""
        existing = await CategoryRepository.get_by_code(session, code)
        if existing:
            existing.name = name
            if parent_id is not None:
                existing.parent_id = parent_id
                existing.depth = depth
            await session.flush()
            return existing
        return await CategoryRepository.create(
            session, code=code, name=name, parent_id=parent_id, depth=depth
        )

    @staticmethod
    async def exists_by_code(session: AsyncSession, code: int) -> bool:
        """Check if category exists by code."""
        result = await session.execute(
            select(Category.id).where(Category.code == code).limit(1)
        )
        return result.scalar_one_or_none() is not None
