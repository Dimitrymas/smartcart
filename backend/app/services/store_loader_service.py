"""Service for loading store locations from OpenStreetMap."""
import httpx
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.store import StoreChain, StoreLocation
from app.repositories.store_repository import StoreChainRepository, StoreLocationRepository
from app.utils.geo import make_point
from app.utils.observability import get_logger

log = get_logger()


class StoreLoaderService:
    """Load store locations from OpenStreetMap via Overpass API."""

    OVERPASS_URL = "https://overpass-api.de/api/interpreter"

    # Belgrade bbox: south, west, north, east
    BELGRADE_BBOX = (44.65, 20.25, 44.95, 20.65)

    # Overpass query (using bbox instead of area for reliability)
    OVERPASS_QUERY_TEMPLATE = """[out:json][timeout:60];
(
  node["shop"="supermarket"]["name"~"Lidl|Maxi|Idea|Univerexport",i]({},{},{},{});
  way["shop"="supermarket"]["name"~"Lidl|Maxi|Idea|Univerexport",i]({},{},{},{});
  node["shop"="convenience"]["name"~"Lidl|Maxi|Idea|Univerexport",i]({},{},{},{});
  way["shop"="convenience"]["name"~"Lidl|Maxi|Idea|Univerexport",i]({},{},{},{});
);
out center tags;"""

    CHAIN_MAPPING = {
        "lidl": "Lidl",
        "maxi": "Maxi",
        "idea": "Idea",
        "univerexport": "Univerexport",
    }

    @classmethod
    async def load_stores_from_osm(
        cls,
        session: AsyncSession,
        clean: bool = False,
    ) -> dict[str, int]:
        """
        Load store locations from OpenStreetMap.

        Args:
            session: Database session
            clean: If True, delete existing stores first

        Returns:
            Dict with counts: {"chains": 3, "locations": 45}
        """
        if clean:
            log.info("store_loader.cleaning_existing_data")
            # Delete will cascade to locations
            from sqlalchemy import delete
            await session.execute(delete(StoreChain))
            await session.flush()

        # Create store chains
        log.info("store_loader.creating_chains")
        chains = {}
        for chain_name in cls.CHAIN_MAPPING.values():
            # Check if exists
            existing = await StoreChainRepository.get_by_name(session, chain_name)
            if existing:
                chains[chain_name.lower()] = existing
            else:
                chain = await StoreChainRepository.create(session, chain_name)
                chains[chain_name.lower()] = chain
                log.info("store_loader.chain_created", name=chain_name)

        # Fetch data from Overpass
        log.info("store_loader.fetching_osm_data")

        # Build query with bbox (4 times for 4 query types)
        bbox = cls.BELGRADE_BBOX
        query = cls.OVERPASS_QUERY_TEMPLATE.format(
            *bbox, *bbox, *bbox, *bbox
        )

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                cls.OVERPASS_URL,
                data={"data": query},
            )
            response.raise_for_status()
            data = response.json()

        elements = data.get("elements", [])
        log.info("store_loader.osm_elements_received", count=len(elements))

        locations_created = 0
        for element in elements:
            tags = element.get("tags", {})
            name = tags.get("name", "")

            # Determine chain
            chain_key = None
            name_lower = name.lower()
            for key, canonical in cls.CHAIN_MAPPING.items():
                if key in name_lower:
                    chain_key = canonical.lower()
                    break

            if not chain_key or chain_key not in chains:
                continue

            # Extract coordinates
            lat, lon = cls._extract_coordinates(element)
            if not lat or not lon:
                log.warning("store_loader.no_coordinates", name=name)
                continue

            # Extract address
            address = cls._build_address(tags)
            city = tags.get("addr:city", "Belgrade")

            # Create location
            chain = chains[chain_key]
            geom_wkt = make_point(lat, lon)

            location = await StoreLocationRepository.create(
                session,
                chain_id=chain.id,
                name=name,
                address=address,
                city=city,
                geom_wkt=geom_wkt,
            )
            locations_created += 1
            log.debug(
                "store_loader.location_created",
                chain=chain.name,
                name=name,
                lat=lat,
                lon=lon,
            )

        await session.flush()

        log.info(
            "store_loader.completed",
            chains=len(chains),
            locations=locations_created,
        )

        return {
            "chains": len(chains),
            "locations": locations_created,
        }

    @staticmethod
    def _extract_coordinates(element: dict) -> tuple[Optional[float], Optional[float]]:
        """Extract lat/lon from OSM element (node or way/relation with center)."""
        # For nodes
        if element.get("type") == "node":
            return element.get("lat"), element.get("lon")

        # For ways/relations with center
        center = element.get("center")
        if center:
            return center.get("lat"), center.get("lon")

        return None, None

    @staticmethod
    def _build_address(tags: dict) -> Optional[str]:
        """Build address string from OSM tags."""
        street = tags.get("addr:street")
        housenumber = tags.get("addr:housenumber")

        if street and housenumber:
            return f"{street} {housenumber}"
        elif street:
            return street

        return None
