import httpx
import logging
from fastapi import HTTPException

# ==============================================================
# Geocoding Service — Interfaces with OpenStreetMap Nominatim
# Supports forward (city -> coord) and reverse (coord -> address)
# ==============================================================

logger = logging.getLogger("cascadeai")

# In-memory geocoding cache to prevent duplicate external requests
GEO_CACHE = {}

HEADERS = {
    "User-Agent": "CascadeAI/1.0 (contact@cascadeai.app)"
}

async def forward_geocode(city: str) -> dict:
    """
    Resolves a manual city search string to coordinates using OSM Nominatim.
    """
    cache_key = f"forward_{city.lower().strip()}"
    if cache_key in GEO_CACHE:
        logger.info(f"Geocoding Cache Hit for forward search: {city}")
        return GEO_CACHE[cache_key]

    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": city,
        "format": "json",
        "limit": 1
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params, headers=HEADERS)
        
        if response.status_code == 200:
            results = response.json()
            if results:
                data = results[0]
                resolved = {
                    "lat": float(data["lat"]),
                    "lon": float(data["lon"]),
                    "display_name": data["display_name"],
                    "city": city,
                    "live": True
                }
                GEO_CACHE[cache_key] = resolved
                return resolved
                
        # Handle empty results by throwing exception to trigger fallback
        raise ValueError("No geocoding results found")
        
    except Exception as exc:
        logger.warning(f"OSM Nominatim Geocode failure: {exc}. Falling back to default registry.")
        # Local fallback coords registry for standard cities
        fallbacks = {
            "vijayawada": {"lat": 16.5062, "lon": 80.6480, "display_name": "Vijayawada, Krishna, Andhra Pradesh, India"},
            "hyderabad": {"lat": 17.3850, "lon": 78.4867, "display_name": "Hyderabad, Telangana, India"},
            "chennai": {"lat": 13.0827, "lon": 80.2707, "display_name": "Chennai, Tamil Nadu, India"},
            "mumbai": {"lat": 19.0760, "lon": 72.8777, "display_name": "Mumbai, Maharashtra, India"},
            "visakhapatnam": {"lat": 17.6868, "lon": 83.2185, "display_name": "Visakhapatnam, Andhra Pradesh, India"}
        }
        city_key = city.lower().strip()
        if city_key in fallbacks:
            resolved = {**fallbacks[city_key], "city": city, "live": False}
        else:
            resolved = {
                "lat": 20.5937, "lon": 78.9629,
                "display_name": f"{city}, India",
                "city": city,
                "live": False
            }
        GEO_CACHE[cache_key] = resolved
        return resolved

async def reverse_geocode(lat: float, lon: float) -> dict:
    """
    Resolves coordinate values to structural address fields using OSM Nominatim.
    """
    # Round coordinates to 4 decimals for cache indexing (~11 meters precision)
    rounded_lat = round(lat, 4)
    rounded_lon = round(lon, 4)
    cache_key = f"reverse_{rounded_lat}_{rounded_lon}"
    
    if cache_key in GEO_CACHE:
        return GEO_CACHE[cache_key]

    url = "https://nominatim.openstreetmap.org/reverse"
    params = {
        "lat": lat,
        "lon": lon,
        "format": "json"
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params, headers=HEADERS)
            
        if response.status_code == 200:
            data = response.json()
            addr = data.get("address", {})
            city_name = addr.get("city") or addr.get("town") or addr.get("village") or addr.get("suburb") or "Unknown Region"
            
            resolved = {
                "lat": lat,
                "lon": lon,
                "city": city_name,
                "district": addr.get("county") or addr.get("state_district") or "Unknown District",
                "state": addr.get("state") or "Unknown State",
                "country": addr.get("country") or "Unknown Country",
                "display_name": data.get("display_name", f"{lat}, {lon}"),
                "live": True
            }
            GEO_CACHE[cache_key] = resolved
            return resolved
            
        raise ValueError("Reverse geocode failed")
        
    except Exception as exc:
        logger.warning(f"OSM Nominatim Reverse Geocode failure: {exc}. Using fallback.")
        resolved = {
            "lat": lat,
            "lon": lon,
            "city": "Detected Location",
            "district": "Local Area",
            "state": "Local Region",
            "country": "India",
            "display_name": f"{lat:.4f}, {lon:.4f}",
            "live": False
        }
        GEO_CACHE[cache_key] = resolved
        return resolved
