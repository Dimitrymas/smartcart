"""Repository for shopping plan operations."""
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.shopping import ShoppingPlan


class ShoppingPlanRepository:
    """Repository for ShoppingPlan CRUD operations."""

    @staticmethod
    async def get_by_id(
        session: AsyncSession, plan_id: str
    ) -> Optional[ShoppingPlan]:
        """
        Get shopping plan by ID.

        Args:
            session: Database session
            plan_id: Shopping plan UUID

        Returns:
            ShoppingPlan or None if not found
        """
        result = await session.execute(
            select(ShoppingPlan).where(ShoppingPlan.id == plan_id)
        )
        return result.scalar_one_or_none()
