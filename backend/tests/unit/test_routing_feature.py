import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from app.utils.google_maps import google_maps_route_url, google_maps_multistop_url
from app.services.store_service import StoreService
from app.models.store import StoreLocation

@pytest.mark.asyncio
async def test_google_maps_route_url():
    url = google_maps_route_url(10.0, 10.0, 20.0, 20.0, "driving")
    assert "https://www.google.com/maps/dir/?" in url
    assert "origin=10.0%2C10.0" in url
    assert "destination=20.0%2C20.0" in url
    assert "travelmode=driving" in url

@pytest.mark.asyncio
async def test_google_maps_multistop_url():
    stops = [(11.0, 11.0), (12.0, 12.0), (13.0, 13.0)]
    url = google_maps_multistop_url(10.0, 10.0, stops)
    # Multistop uses safe="|," so commas are NOT encoded
    assert "origin=10.0,10.0" in url
    assert "destination=13.0,13.0" in url
    # Check for waypoints presence roughly to avoid encoding issues
    assert "waypoints=" in url
    assert "11.0" in url
    assert "12.0" in url

@pytest.mark.asyncio
async def test_store_service_route_single():
    # Mock Repository
    with patch("app.services.store_service.StoreLocationRepository.get_by_ids", new_callable=AsyncMock) as mock_get_by_ids:
        # Mock extract_coords
        with patch("app.services.store_service.extract_coords", side_effect=lambda g: (g.lat, g.lon)):
            
            # Update mock stores to have names and addresses
            store1 = MagicMock(spec=StoreLocation)
            store1.id = "s1"
            store1.geom = MagicMock(lat=11.0, lon=11.0)
            store1.name = "Maxi"
            store1.address = "London 1"
            store1.city = "Belgrade"
            # Since names are present, URL should contain them
            
            mock_get_by_ids.return_value = [store1]
            
            session = AsyncMock()
            result = await StoreService.get_route_link(session, 10.0, 10.0, store_ids=["s1"])
            
            assert result["ordered_stores"] == [store1]
            # Now we expect name address city, comma preserved, space as plus
            assert "destination=Maxi,+London+1,+Belgrade" in result["url"]
            assert "origin=10.0,10.0" in result["url"]

@pytest.mark.asyncio
async def test_store_service_greedy_sort():
     with patch("app.services.store_service.StoreLocationRepository.get_by_ids", new_callable=AsyncMock) as mock_get_by_ids:
        with patch("app.services.store_service.extract_coords", side_effect=lambda g: (g.lat, g.lon)):
            
            # Create 3 stores
            
            sA = MagicMock(spec=StoreLocation, id="A")
            sA.geom = MagicMock(lat=10.0, lon=0.0)
            sA.name = "A"
            sA.address = "AddrA"
            sA.city = "CityA"
            
            sB = MagicMock(spec=StoreLocation, id="B")
            sB.geom = MagicMock(lat=0.0, lon=2.0)
            sB.name = "B"
            sB.address = "AddrB"
            sB.city = "CityB"
            
            sC = MagicMock(spec=StoreLocation, id="C")
            sC.geom = MagicMock(lat=0.0, lon=100.0)
            sC.name = "C"
            sC.address = "AddrC"
            sC.city = "CityC"
            
            mock_get_by_ids.return_value = [sA, sB, sC]
            
            session = AsyncMock()
            result = await StoreService.get_route_link(session, 0.0, 0.0, store_ids=["A", "B", "C"])
            
            ordered = result["ordered_stores"]
            assert len(ordered) == 3
            assert ordered[0].id == "B"
            assert ordered[1].id == "A"
            assert ordered[2].id == "C"
            
            # Verify URL uses names
            url = result["url"]
            print(f"DEBUG URL: {url}")
            # B -> A -> C
            # Origin -> B -> A -> C
            # urlencode uses + for spaces, and we used safe="," so commas are preserved
            assert "destination=C,+AddrC,+CityC" in url
            assert "B,+AddrB,+CityB" in url
