"""Utilities for working with geolocation (PostGIS)."""
import math

from geoalchemy2 import WKBElement
from geoalchemy2.shape import to_shape
from shapely.geometry import Point


def make_point(lat: float, lon: float) -> str:
    """Create WKT POINT from lat/lon for database insertion."""
    # PostGIS: POINT(lon lat) - longitude first!
    return f"SRID=4326;POINT({lon} {lat})"


def extract_coords(location: WKBElement | None) -> tuple[float, float] | None:
    """Extract (lat, lon) from Geography column."""
    if location is None:
        return None
    point: Point = to_shape(location)
    return (point.y, point.x)  # lat, lon


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points
    on the earth (specified in decimal degrees).
    Returns distance in meters.
    """
    # Convert decimal degrees to radians
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

    # Haversine formula
    dlon = lon2 - lon1
    dlat = lat2 - lat1
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    )
    c = 2 * math.asin(math.sqrt(a))
    r = 6371000  # Radius of earth in meters
    return c * r
