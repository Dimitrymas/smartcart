"""Service for store-related business logic."""
from sqlalchemy.ext.asyncio import AsyncSession

from app.extensions.errors.store import (
    InvalidCoordinatesError,
    PlanHasNoCoordinatesError,
    ShoppingPlanNotFoundError,
)
from app.models.store import StoreLocation
from app.repositories.shopping_list_repository import ShoppingListRepository
from app.repositories.shopping_plan_repository import ShoppingPlanRepository
from app.repositories.store_repository import StoreLocationRepository
from app.repositories.store_repository import StoreLocationRepository
from app.utils.geo import extract_coords, haversine_distance
from app.utils.google_maps import (
    google_maps_multistop_url,
    google_maps_place_url,
    google_maps_route_url,
)
from app.utils.observability import get_logger

log = get_logger()


class StoreService:
    """Service for store-related business logic."""

    @staticmethod
    def _validate_coordinates(lat: float, lon: float) -> None:
        """
        Validate latitude and longitude coordinates.

        Args:
            lat: Latitude (-90 to 90)
            lon: Longitude (-180 to 180)

        Raises:
            InvalidCoordinatesError: If coordinates are out of valid range
        """
        if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
            raise InvalidCoordinatesError()

    @staticmethod
    async def get_nearest_stores_for_plan(
        session: AsyncSession,
        plan_id: str,
        radius_m: int = 5000,
    ) -> list[tuple[StoreLocation, float]]:
        """
        Get nearest stores for chains where shopping list products are sold.

        Args:
            session: Database session
            plan_id: Shopping plan ID
            radius_m: Search radius in meters

        Returns:
            List of (StoreLocation, distance_in_meters) tuples

        Raises:
            ShoppingPlanNotFoundError: If plan does not exist
            PlanHasNoCoordinatesError: If plan has no user coordinates
            InvalidCoordinatesError: If coordinates are invalid
        """
        plan = await ShoppingPlanRepository.get_by_id(session, plan_id)
        if not plan:
            raise ShoppingPlanNotFoundError()

        if plan.user_lat is None or plan.user_lon is None:
            raise PlanHasNoCoordinatesError()

        StoreService._validate_coordinates(plan.user_lat, plan.user_lon)

        chain_ids = await ShoppingListRepository.get_chain_ids_for_list(
            session, plan.list_id
        )

        if not chain_ids:
            log.info("store.no_chains_for_plan", plan_id=plan_id)
            return []

        results = await StoreLocationRepository.get_nearest_per_chain(
            session, plan.user_lat, plan.user_lon, chain_ids, radius_m
        )

        log.info(
            "store.nearest_for_plan_fetched",
            plan_id=plan_id,
            chain_count=len(chain_ids),
            found_stores=len(results),
        )


        return results

    @staticmethod
    async def get_route_link(
        session: AsyncSession,
        origin_lat: float,
        origin_lon: float,
        store_ids: list[str] | None = None,
        list_id: str | None = None,
        mode: str = "walking",
    ) -> dict:
        """
        Generate route link and ordered list of stores.

        Args:
            session: Database session
            origin_lat: Origin latitude
            origin_lon: Origin longitude
            store_ids: Optional list of store IDs to visit
            list_id: Optional shopping list ID (used if store_ids not provided)
            mode: Travel mode (walking, driving)

        Returns:
            Dictionary with "url" and "ordered_stores"
        """
        StoreService._validate_coordinates(origin_lat, origin_lon)

        stores: list[StoreLocation] = []

        if store_ids:
            # explicit stores
            stores = await StoreLocationRepository.get_by_ids(session, store_ids)
        elif list_id:
            # auto-detect stores from list
            # We need a plan to get nearest stores. But wait, get_nearest... takes plan_id.
            # We might not have a plan yet.
            # But the requirement says "routeLink(listId)".
            # If no store_ids, we need to find nearest stores for the list items.
            # Reuse logic from get_nearest_stores_for_plan but adapted for direct list usage?
            # Or assume we create a logical "plan" on the fly.
            # Let's check existing logic: get_nearest_stores_for_plan uses ShoppingListRepository.get_chain_ids_for_list
            
            chain_ids = await ShoppingListRepository.get_chain_ids_for_list(
                session, list_id
            )
            if chain_ids:
                # We use origin as the search point
                results = await StoreLocationRepository.get_nearest_per_chain(
                    session, origin_lat, origin_lon, chain_ids
                )
                stores = [loc for loc, _ in results]
        
        if not stores:
            return {"url": "", "ordered_stores": []}

        # Optimization: Greedy TSP
        ordered_stores: list[StoreLocation] = []
        unvisited = stores[:]
        
        current_lat, current_lon = origin_lat, origin_lon

        while unvisited:
            # Find nearest to current position
            nearest_store = None
            min_dist = float("inf")
            nearest_idx = -1

            for i, store in enumerate(unvisited):
                coords = extract_coords(store.geom)
                if not coords:
                    continue
                
                s_lat, s_lon = coords
                dist = haversine_distance(current_lat, current_lon, s_lat, s_lon)
                
                if dist < min_dist:
                    min_dist = dist
                    nearest_store = store
                    nearest_idx = i
            
            if nearest_store:
                ordered_stores.append(nearest_store)
                unvisited.pop(nearest_idx)
                
                # Update current pos to this store
                s_coords = extract_coords(nearest_store.geom)
                if s_coords:
                    current_lat, current_lon = s_coords
            else:
                # Should not happen if stores have geoms, but safety break
                break

        # Generate URL
        # Extract tuples or strings for URL generator
        stops_coords = []
        for s in ordered_stores:
             # Try to use Name, Address, City if available for better text matching in Google Maps
             if s.name and s.address:
                 parts = [s.name, s.address]
                 if s.city:
                     parts.append(s.city)
                 stops_coords.append(", ".join(parts))
             else:
                 # Fallback to coordinates
                 coords = extract_coords(s.geom)
                 if coords:
                     stops_coords.append(coords)

        # We pass the list to multistop url which now handles length=1 logic internally too
        # But we still have our own check above? No, I updated utils to handle it.
        # But wait, my util update handles len=1 logic but calls route_url which takes lat/lon?
        # Let's check the util implementation.
        # If I pass a string to len=1 branch in util, it might break if I didn't update route_url signature or logic there?
        # I updated multistop, but if len==1 it called route_url(lat, lon, stops[0][0]...) 
        # I need to check if I updated that part of logic in the REPLACEMENT content of utils.
        # I did:
        # if len(stops) == 1: ... return "https...destination=dest"
        # So it handles string dest properly.
        
        url = google_maps_multistop_url(
            origin_lat, origin_lon, stops_coords, mode
        )

        return {
            "url": url,
            "ordered_stores": ordered_stores
        }
