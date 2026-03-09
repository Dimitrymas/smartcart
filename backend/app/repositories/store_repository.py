from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.store import StoreChain, StoreLocation
from app.utils.geo import make_point


class StoreChainRepository:
    """Repository for store chain operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, chain_id: str) -> Optional[StoreChain]:
        result = await session.execute(
            select(StoreChain).where(StoreChain.id == chain_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_name(session: AsyncSession, name: str) -> Optional[StoreChain]:
        result = await session.execute(
            select(StoreChain).where(StoreChain.name == name)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(session: AsyncSession, name: str) -> StoreChain:
        """Create new store chain."""
        chain = StoreChain(name=name)
        session.add(chain)
        await session.flush()
        return chain

    @staticmethod
    async def get_or_create(session: AsyncSession, name: str) -> StoreChain:
        """Get existing chain or create new one."""
        chain = await StoreChainRepository.get_by_name(session, name)
        if chain:
            return chain
        return await StoreChainRepository.create(session, name)

    @staticmethod
    async def get_all(session: AsyncSession) -> list[StoreChain]:
        result = await session.execute(select(StoreChain))
        return list(result.scalars().all())


class StoreLocationRepository:
    """Repository for store location operations."""

    @staticmethod
    async def get_by_id(session: AsyncSession, location_id: str) -> Optional[StoreLocation]:
        result = await session.execute(
            select(StoreLocation).where(StoreLocation.id == location_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_chain(session: AsyncSession, chain_id: str) -> list[StoreLocation]:
        result = await session.execute(
            select(StoreLocation).where(StoreLocation.chain_id == chain_id)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_by_ids(session: AsyncSession, ids: list[str]) -> list[StoreLocation]:
        result = await session.execute(
            select(StoreLocation).where(StoreLocation.id.in_(ids))
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_by_name_and_chain(
        session: AsyncSession, name: str, chain_id: str
    ) -> Optional[StoreLocation]:
        """Get store location by name and chain."""
        result = await session.execute(
            select(StoreLocation).where(
                StoreLocation.name == name,
                StoreLocation.chain_id == chain_id,
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        chain_id: str,
        name: Optional[str] = None,
        address: Optional[str] = None,
        city: Optional[str] = None,
        geom_wkt: Optional[str] = None,
        is_active: bool = True,
    ) -> StoreLocation:
        """Create new store location."""
        from geoalchemy2 import WKTElement

        location = StoreLocation(
            chain_id=chain_id,
            name=name,
            address=address,
            city=city,
            is_active=is_active,
        )

        if geom_wkt:
            location.geom = WKTElement(geom_wkt, srid=4326)

        session.add(location)
        await session.flush()
        return location

    @staticmethod
    async def get_nearest_per_chain(
        session: AsyncSession,
        lat: float,
        lon: float,
        chain_ids: list[str],
        radius_m: int = 5000,
    ) -> list[tuple[StoreLocation, float]]:
        """
        Get one nearest active store for each specified chain within radius.

        Args:
            session: Database session
            lat: User latitude
            lon: User longitude
            chain_ids: List of chain IDs to search
            radius_m: Search radius in meters

        Returns:
            List of (StoreLocation, distance_in_meters) tuples
        """
        if not chain_ids:
            return []

        user_point = func.ST_GeogFromText(make_point(lat, lon))
        distance_expr = func.ST_Distance(StoreLocation.geom, user_point)

        ranked = (
            select(
                StoreLocation.id.label("loc_id"),
                distance_expr.label("distance"),
                func.row_number()
                .over(partition_by=StoreLocation.chain_id, order_by=distance_expr)
                .label("rn"),
            )
            .where(StoreLocation.is_active == True)
            .where(StoreLocation.geom.isnot(None))
            .where(StoreLocation.chain_id.in_(chain_ids))
            .where(func.ST_DWithin(StoreLocation.geom, user_point, radius_m))
            .subquery()
        )

        stmt = (
            select(StoreLocation, ranked.c.distance)
            .join(ranked, StoreLocation.id == ranked.c.loc_id)
            .where(ranked.c.rn == 1)
            .options(selectinload(StoreLocation.chain))
            .order_by(ranked.c.distance)
        )

        result = await session.execute(stmt)
        return [(row[0], row[1]) for row in result.all()]
