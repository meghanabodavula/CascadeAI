import httpx
import math
import time
import logging
from datetime import datetime

# ==============================================================
# OpenStreetMap Overpass API Service — Resource Extraction
# Dynamically queries nearby hospitals, police, fire, shelters,
# waterways, and highways, with adaptive radius expansion (5km to 60km).
# ==============================================================

logger = logging.getLogger("cascadeai")

# In-memory OSM cache (5-minute expiration)
OSM_CACHE = {}
CACHE_EXPIRY_SECONDS = 300

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Computes Haversine distance in meters between two geolocations.
    """
    R = 6371000.0  # Earth's radius in meters
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2.0)**2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0)**2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

async def query_overpass(lat: float, lon: float, radius: int) -> list:
    """
    Queries OSM Overpass server for target features in a given radius.
    """
    overpass_endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://lz4.overpass-api.de/api/interpreter"
    ]
    
    query = f"""
    [out:json][timeout:12];
    (
      node["amenity"~"hospital|fire_station|police|school"](around:{radius}, {lat}, {lon});
      node["social_facility"="shelter"](around:{radius}, {lat}, {lon});
      way["highway"~"motorway|trunk|primary|secondary"](around:{radius}, {lat}, {lon});
      way["waterway"~"river|canal|drain"](around:{radius}, {lat}, {lon});
      node["waterway"~"river|canal|drain"](around:{radius}, {lat}, {lon});
    );
    out center;
    """
    
    # Try multiple endpoints for reliability
    for endpoint in overpass_endpoints:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(endpoint, data={"data": query})
            if response.status_code == 200:
                data = response.json()
                return data.get("elements", [])
        except Exception as e:
            logger.warning(f"Overpass endpoint {endpoint} failed: {e}. Trying backup...")
            continue
            
    raise ConnectionError("All Overpass API endpoints are temporarily offline.")

async def fetch_nearby_resources(lat: float, lon: float) -> dict:
    """
    Fetches nearby emergency and hydrological resources, sorting them by proximity
    and recursively expanding search radius (5km -> 15km -> 30km -> 60km) if needed.
    """
    # Round coordinates to 2 decimals (~1km grid size) for optimal caching
    rounded_lat = round(lat, 2)
    rounded_lon = round(lon, 2)
    cache_key = f"osm_{rounded_lat}_{rounded_lon}"
    
    now = time.time()
    if cache_key in OSM_CACHE:
        entry = OSM_CACHE[cache_key]
        if now - entry["timestamp"] < CACHE_EXPIRY_SECONDS:
            logger.info(f"OSM Cache Hit for coordinates: {rounded_lat}, {rounded_lon}")
            return entry["data"]
            
    # Radii steps to expand recursively
    radii_steps = [5000, 15000, 30000, 60000]
    raw_elements = []
    resolved_radius = 5000
    
    # Try querying OSM Overpass with dynamic expansion
    try:
        for rad in radii_steps:
            resolved_radius = rad
            logger.info(f"Querying Overpass API at radius {rad}m around {lat}, {lon}")
            elements = await query_overpass(lat, lon, rad)
            
            # Verify if we found useful elements (need at least 1 waterway or 2 amenities/roads)
            waterways = [e for e in elements if "waterway" in e.get("tags", {})]
            highways = [e for e in elements if "highway" in e.get("tags", {})]
            amenities = [e for e in elements if "amenity" in e.get("tags", {}) or "social_facility" in e.get("tags", {})]
            
            if (waterways and highways) or (len(elements) > 8) or rad == radii_steps[-1]:
                raw_elements = elements
                break
                
        # Parse and sort elements
        hospitals = []
        shelters = []
        fire_stations = []
        police_stations = []
        rivers = []
        roads = []
        
        for el in raw_elements:
            tags = el.get("tags", {})
            name = tags.get("name") or tags.get("official_name")
            
            # Resolve lat/lon coordinates from center or direct fields
            el_lat = el.get("lat") or el.get("center", {}).get("lat")
            el_lon = el.get("lon") or el.get("center", {}).get("lon")
            if not el_lat or not el_lon:
                continue
                
            dist = haversine_distance(lat, lon, el_lat, el_lon)
            
            # Map object
            item = {
                "id": str(el["id"]),
                "name": name,
                "lat": el_lat,
                "lon": el_lon,
                "distance_meters": dist,
                "type": "other"
            }
            
            if "amenity" in tags:
                amenity = tags["amenity"]
                if amenity == "hospital":
                    item["type"] = "hospital"
                    item["capacity"] = tags.get("capacity", "300 beds")
                    item["baseStatus"] = "normal"
                    item["baseLoad"] = "60%"
                    item["contact"] = tags.get("phone", "+91 000 000 0000")
                    item["baseDetails"] = tags.get("description", "Dynamic trauma and triage facility.")
                    hospitals.append(item)
                elif amenity == "police":
                    item["type"] = "police"
                    item["capacity"] = "40 officers"
                    item["baseStatus"] = "normal"
                    item["baseLoad"] = "Active"
                    item["contact"] = "+91 000 000 0000"
                    item["baseDetails"] = "Municipal security coordination post."
                    police_stations.append(item)
                elif amenity == "fire_station":
                    item["type"] = "fire"
                    item["capacity"] = "8 tenders"
                    item["baseStatus"] = "normal"
                    item["baseLoad"] = "Ready"
                    item["contact"] = "+91 000 000 0000"
                    item["baseDetails"] = "Dispatches heavy pumps and rescue teams."
                    fire_stations.append(item)
                elif amenity == "school":
                    # Fallback relief shelters in schools
                    if not name:
                        item["name"] = "Community Relief Shelter"
                    item["type"] = "shelter"
                    item["capacity"] = "400 persons"
                    item["baseStatus"] = "normal"
                    item["baseLoad"] = "30%"
                    item["contact"] = "+91 000 000 0000"
                    item["baseDetails"] = "Municipal relief shelter setup."
                    shelters.append(item)
                    
            elif tags.get("social_facility") == "shelter" or tags.get("social_facility:for") == "refugee":
                item["type"] = "shelter"
                item["capacity"] = "500 persons"
                item["baseStatus"] = "normal"
                item["baseLoad"] = "25%"
                item["contact"] = "+91 000 000 0000"
                item["baseDetails"] = "Designated disaster relief center."
                shelters.append(item)
                
            elif "waterway" in tags:
                item["type"] = "river"
                if name:
                    rivers.append(item)
            elif "highway" in tags:
                item["type"] = "road"
                if name:
                    roads.append(item)

        # Sort by distance
        hospitals.sort(key=lambda x: x["distance_meters"])
        shelters.sort(key=lambda x: x["distance_meters"])
        fire_stations.sort(key=lambda x: x["distance_meters"])
        police_stations.sort(key=lambda x: x["distance_meters"])
        rivers.sort(key=lambda x: x["distance_meters"])
        roads.sort(key=lambda x: x["distance_meters"])
        
        result = {
            "hospitals": hospitals,
            "shelters": shelters,
            "fire_stations": fire_stations,
            "police_stations": police_stations,
            "rivers": rivers,
            "roads": roads,
            "search_radius_meters": resolved_radius,
            "live": True
        }
        
        OSM_CACHE[cache_key] = {"timestamp": now, "data": result}
        return result
        
    except Exception as exc:
        logger.warning(f"Overpass query failed: {exc}. Generating fallback emergency resources.")
        # Graceful Fallback: Generate mock items relative to coordinate center offset
        result = {
            "hospitals": [
                {
                    "id": "fb-hosp-1", "name": "General Hospital", "type": "hospital",
                    "lat": lat + 0.003, "lon": lon - 0.005, "distance_meters": 540,
                    "capacity": "300 beds", "baseStatus": "normal", "baseLoad": "60%",
                    "contact": "+91 000 000 0000", "baseDetails": "Primary local medical care unit."
                }
            ],
            "shelters": [
                {
                    "id": "fb-shel-1", "name": "Municipal Relief Shelter", "type": "shelter",
                    "lat": lat - 0.005, "lon": lon + 0.007, "distance_meters": 820,
                    "capacity": "400 persons", "baseStatus": "normal", "baseLoad": "25%",
                    "contact": "+91 000 000 0000", "baseDetails": "Disaster relief center."
                }
            ],
            "fire_stations": [
                {
                    "id": "fb-fire-1", "name": "Central Fire Depot", "type": "fire",
                    "lat": lat + 0.008, "lon": lon - 0.002, "distance_meters": 1100,
                    "capacity": "8 tenders", "baseStatus": "normal", "baseLoad": "Ready",
                    "contact": "+91 000 000 0000", "baseDetails": "Dispatches emergency assets."
                }
            ],
            "police_stations": [
                {
                    "id": "fb-pol-1", "name": "District Police Station", "type": "police",
                    "lat": lat - 0.002, "lon": lon - 0.008, "distance_meters": 910,
                    "capacity": "40 officers", "baseStatus": "normal", "baseLoad": "Active",
                    "contact": "+91 000 000 0000", "baseDetails": "Directs local evacuation logistics."
                }
            ],
            "rivers": [
                {
                    "id": "fb-river-1", "name": "Main Drainage Basin", "type": "river",
                    "lat": lat - 0.015, "lon": lon + 0.002, "distance_meters": 1600
                }
            ],
            "roads": [
                {
                    "id": "fb-road-1", "name": "Main Bypass Highway", "type": "road",
                    "lat": lat + 0.005, "lon": lon + 0.005, "distance_meters": 780,
                    "step": 1, "coords": [[lat + 0.005, lon + 0.005], [lat + 0.009, lon + 0.01]]
                }
            ],
            "search_radius_meters": 15000,
            "live": False
        }
        OSM_CACHE[cache_key] = {"timestamp": now, "data": result}
        return result
