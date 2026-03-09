from urllib.parse import urlencode

def google_maps_place_url(lat: float, lon: float) -> str:
    """
    Generate a Google Maps URL for a specific place by coordinates.
    """
    params = {"api": "1", "query": f"{lat},{lon}"}
    return "https://www.google.com/maps/search/?" + urlencode(params)

def google_maps_route_url(
    origin_lat: float, 
    origin_lon: float, 
    dest_lat: float, 
    dest_lon: float, 
    travelmode: str = "walking"
) -> str:
    """
    Generate a Google Maps URL for a route between two points.
    """
    params = {
        "api": "1",
        "origin": f"{origin_lat},{origin_lon}",
        "destination": f"{dest_lat},{dest_lon}",
        "travelmode": travelmode,
    }
    return "https://www.google.com/maps/dir/?" + urlencode(params)

def google_maps_multistop_url(
    origin_lat: float, 
    origin_lon: float, 
    stops: list[tuple[float, float] | str], 
    travelmode: str = "walking"
) -> str:
    """
    Generate a Google Maps URL for a multi-stop route.
    
    Args:
        origin_lat: Origin latitude
        origin_lon: Origin longitude
        stops: List of (lat, lon) tuples OR address strings in visiting order
        travelmode: Travel mode (walking, driving, transit)
    """
    if not stops:
        return ""

    def format_stop(stop: tuple[float, float] | str) -> str:
        if isinstance(stop, str):
            return stop
        return f"{stop[0]},{stop[1]}"

    # Origin is the start point
    origin = f"{origin_lat},{origin_lon}"
    
    # Destination is the last stop
    dest = format_stop(stops[-1])
    
    # Check if single stop routing
    if len(stops) == 1:
        params = {
            "api": "1",
            "origin": origin,
            "destination": dest,
            "travelmode": travelmode,
        }
        return "https://www.google.com/maps/dir/?" + urlencode(params, safe="|," )

    # Multi-stop waypoints (all except last)
    waypoints_list = stops[:-1]
    
    params = {
        "api": "1",
        "origin": origin,
        "destination": dest,
        "travelmode": travelmode,
    }
    
    if waypoints_list:
        params["waypoints"] = "|".join(format_stop(s) for s in waypoints_list)

    # safe="|," to prevent encoding of separators. 
    # Commas from "lat,lon" are safe. Commas within addresses might be encoded by urlencode anyway?
    # urlencode encodes values. The safe param prevents encoding of keys/value separators if we manually built query.
    # But here we pass dict. 
    # Actually, if we pass "Maxi, Belgrade" urlencode will encode comma as %2C.
    # Google Maps works with %2C.
    # The pipe | for waypoints must not be encoded effectively.
    # safe="|, " handles that.
    return "https://www.google.com/maps/dir/?" + urlencode(params, safe="|,")
