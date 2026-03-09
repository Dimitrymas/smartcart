"""GraphQL types for store-related entities."""
from __future__ import annotations

from typing import Optional, TYPE_CHECKING

import strawberry

if TYPE_CHECKING:
    from app.models.store import StoreChain, StoreLocation


@strawberry.type(description="Store chain (Lidl, Maxi, Idea)")
class StoreChainType:
    id: str = strawberry.field(description="Chain UUID")
    name: str = strawberry.field(description="Chain name")

    @classmethod
    def from_model(cls, chain: StoreChain) -> StoreChainType:
        return cls(id=chain.id, name=chain.name)


@strawberry.type(description="Physical store location")
class StoreLocationType:
    id: str = strawberry.field(description="Location UUID")
    chain_id: str = strawberry.field(description="Chain UUID")
    name: Optional[str] = strawberry.field(description="Store name")
    address: Optional[str] = strawberry.field(description="Street address")
    city: Optional[str] = strawberry.field(description="City name")
    latitude: Optional[float] = strawberry.field(description="Latitude coordinate")
    longitude: Optional[float] = strawberry.field(description="Longitude coordinate")
    is_active: bool = strawberry.field(description="Whether store is active")

    @classmethod
    def from_model(cls, location: StoreLocation) -> StoreLocationType:
        from app.utils.geo import extract_coords

        coords = extract_coords(location.geom)
        lat, lon = coords if coords else (None, None)

        return cls(
            id=location.id,
            chain_id=location.chain_id,
            name=location.name,
            address=location.address,
            city=location.city,
            latitude=lat,
            longitude=lon,
            is_active=location.is_active,
        )


@strawberry.type(description="Nearest store from a chain with distance")
class NearestStoreType:
    chain: StoreChainType = strawberry.field(description="Store chain")
    store: StoreLocationType = strawberry.field(description="Store location")
    distance_m: float = strawberry.field(description="Distance in meters")

    @classmethod
    def from_location_with_distance(
        cls, location: StoreLocation, distance_m: float
    ) -> NearestStoreType:
        return cls(
            chain=StoreChainType.from_model(location.chain),
            store=StoreLocationType.from_model(location),
            distance_m=round(distance_m, 1),
        )


@strawberry.type(description="Route link result with ordered stores")
class RouteLinkResult:
    url: str = strawberry.field(description="Google Maps URL")
    ordered_stores: list[StoreLocationType] = strawberry.field(
        description="Ordered list of stores in the route"
    )
