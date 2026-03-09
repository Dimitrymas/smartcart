from datetime import date
from decimal import Decimal
from typing import Optional

from sqlalchemy import select, and_, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.pricing import StoreSku, PriceListBatch, PriceOffer
from app.models.store import StoreChain


class StoreSkuRepository:
    """Repository for store SKU operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, sku_id: str) -> Optional[StoreSku]:
        result = await session.execute(
            select(StoreSku).where(StoreSku.id == sku_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_chain_and_barcode(
        session: AsyncSession, chain_id: str, barcode: str
    ) -> Optional[StoreSku]:
        result = await session.execute(
            select(StoreSku).where(
                and_(StoreSku.chain_id == chain_id, StoreSku.barcode == barcode)
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        chain_id: str,
        barcode: str,
        raw_name: str,
        raw_brand: Optional[str] = None,
        unit: Optional[str] = None,
        product_id: Optional[str] = None,
    ) -> StoreSku:
        sku = StoreSku(
            chain_id=chain_id,
            barcode=barcode,
            raw_name=raw_name,
            raw_brand=raw_brand,
            unit=unit,
            product_id=product_id,
        )
        session.add(sku)
        await session.flush()
        return sku

    @staticmethod
    async def get_by_product_id(
        session: AsyncSession, product_id: str
    ) -> list[StoreSku]:
        """Get all store SKUs linked to a canonical product."""
        result = await session.execute(
            select(StoreSku)
            .where(and_(StoreSku.product_id == product_id, StoreSku.is_active == True))
            .options(selectinload(StoreSku.chain))
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_by_product_ids(
        session: AsyncSession, product_ids: list[str]
    ) -> list[StoreSku]:
        """Get all store SKUs for multiple products."""
        if not product_ids:
            return []
        result = await session.execute(
            select(StoreSku)
            .where(and_(StoreSku.product_id.in_(product_ids), StoreSku.is_active == True))
            .options(selectinload(StoreSku.chain))
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_or_create(
        session: AsyncSession,
        chain_id: str,
        barcode: str,
        raw_name: str,
        raw_brand: Optional[str] = None,
        unit: Optional[str] = None,
        product_id: Optional[str] = None,
    ) -> StoreSku:
        """Get existing SKU or create new one."""
        existing = await StoreSkuRepository.get_by_chain_and_barcode(
            session, chain_id, barcode
        )
        if existing:
            return existing
        return await StoreSkuRepository.create(
            session, chain_id, barcode, raw_name, raw_brand, unit, product_id
        )


class PriceListBatchRepository:
    """Repository for price list batch operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, batch_id: str) -> Optional[PriceListBatch]:
        result = await session.execute(
            select(PriceListBatch).where(PriceListBatch.id == batch_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_chain_and_date(
        session: AsyncSession, chain_id: str, price_list_date: date
    ) -> Optional[PriceListBatch]:
        result = await session.execute(
            select(PriceListBatch).where(
                and_(
                    PriceListBatch.chain_id == chain_id,
                    PriceListBatch.price_list_date == price_list_date,
                )
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        chain_id: str,
        price_list_date: date,
        source_file: Optional[str] = None,
    ) -> PriceListBatch:
        batch = PriceListBatch(
            chain_id=chain_id,
            price_list_date=price_list_date,
            source_file=source_file,
        )
        session.add(batch)
        await session.flush()
        return batch

    @staticmethod
    async def get_or_create(
        session: AsyncSession,
        chain_id: str,
        price_list_date: date,
        source_file: Optional[str] = None,
    ) -> PriceListBatch:
        """Get existing batch or create new one."""
        existing = await PriceListBatchRepository.get_by_chain_and_date(
            session, chain_id, price_list_date
        )
        if existing:
            return existing
        return await PriceListBatchRepository.create(
            session, chain_id, price_list_date, source_file
        )


class PriceOfferRepository:
    """Repository for price offer operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, offer_id: str) -> Optional[PriceOffer]:
        result = await session.execute(
            select(PriceOffer).where(PriceOffer.id == offer_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_sku_and_batch(
        session: AsyncSession, store_sku_id: str, batch_id: str
    ) -> Optional[PriceOffer]:
        result = await session.execute(
            select(PriceOffer).where(
                and_(
                    PriceOffer.store_sku_id == store_sku_id,
                    PriceOffer.batch_id == batch_id,
                )
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        batch_id: str,
        store_sku_id: str,
        regular_price: Optional[Decimal] = None,
        unit_price: Optional[Decimal] = None,
        discount_price: Optional[Decimal] = None,
        discount_from: Optional[date] = None,
        discount_to: Optional[date] = None,
        vat_rate: Optional[int] = None,
    ) -> PriceOffer:
        offer = PriceOffer(
            batch_id=batch_id,
            store_sku_id=store_sku_id,
            regular_price=regular_price,
            unit_price=unit_price,
            discount_price=discount_price,
            discount_from=discount_from,
            discount_to=discount_to,
            vat_rate=vat_rate,
        )
        session.add(offer)
        await session.flush()
        return offer

    @staticmethod
    async def get_latest_for_sku(
        session: AsyncSession, store_sku_id: str
    ) -> Optional[PriceOffer]:
        """Get the latest price offer for a SKU (from most recent batch)."""
        result = await session.execute(
            select(PriceOffer)
            .join(PriceListBatch)
            .where(PriceOffer.store_sku_id == store_sku_id)
            .order_by(desc(PriceListBatch.price_list_date))
            .limit(1)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_latest_for_skus(
        session: AsyncSession, store_sku_ids: list[str]
    ) -> list[PriceOffer]:
        """Get latest prices for multiple SKUs.

        Uses a subquery to find the latest batch per SKU.
        """
        if not store_sku_ids:
            return []

        # Subquery: latest batch date per SKU
        latest_batch_subq = (
            select(
                PriceOffer.store_sku_id,
                func.max(PriceListBatch.price_list_date).label("max_date")
            )
            .join(PriceListBatch)
            .where(PriceOffer.store_sku_id.in_(store_sku_ids))
            .group_by(PriceOffer.store_sku_id)
            .subquery()
        )

        # Main query: get offers matching the latest batch
        result = await session.execute(
            select(PriceOffer)
            .join(PriceListBatch)
            .join(
                latest_batch_subq,
                and_(
                    PriceOffer.store_sku_id == latest_batch_subq.c.store_sku_id,
                    PriceListBatch.price_list_date == latest_batch_subq.c.max_date,
                )
            )
            .options(
                selectinload(PriceOffer.store_sku).selectinload(StoreSku.chain)
            )
        )
        return list(result.scalars().all())
