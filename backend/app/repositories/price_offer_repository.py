from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.pricing import PriceOffer


class PriceOfferRepository:
    @staticmethod
    async def get_by_id(
        session: AsyncSession, price_offer_id: str, load_sku: bool = False
    ) -> Optional[PriceOffer]:
        """
        Get price offer by ID.

        Args:
            session: Database session
            price_offer_id: Price offer UUID
            load_sku: Whether to eagerly load store_sku relationship

        Returns:
            PriceOffer or None if not found
        """
        query = select(PriceOffer).where(PriceOffer.id == price_offer_id)
        if load_sku:
            query = query.options(selectinload(PriceOffer.store_sku))
        result = await session.execute(query)
        return result.scalar_one_or_none()
