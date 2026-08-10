import math
import logging
import httpx
from backend.services.weather_service import get_current_weather
from backend.services.prediction_service import generate_prediction
from backend.services.geocoding_service import forward_geocode, reverse_geocode
from backend.services.osm_service import fetch_nearby_resources

# ==============================================================
# Scenario Engine Service — Dynamic Hazard Decision Engine
# Separates heatwaves from floods and computes rationales.
# Enforces hazard severity hierarchies and dynamic populations.
# ==============================================================

logger = logging.getLogger("cascadeai")

async def get_river_discharge(lat: float, lon: float) -> str:
    """
    Queries Open-Meteo Flood API to retrieve real-time river discharge (m3/s) daily forecast.
    """
    url = "https://flood-api.open-meteo.com/v1/flood"
    params = {
        "latitude": lat,
        "longitude": lon,
        "daily": "river_discharge",
        "forecast_days": 1
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params)
        if response.status_code == 200:
            data = response.json()
            discharge_list = data.get("daily", {}).get("river_discharge", [])
            if discharge_list and discharge_list[0] is not None:
                return f"{discharge_list[0]} m³/s"
    except Exception as e:
        logger.warning(f"Open-Meteo Flood discharge API failed: {e}")
    return "Live data unavailable"

async def generate_dynamic_scenario(city: str = None, lat: float = None, lon: float = None) -> dict:
    """
    Evaluates weather telemetry and OSM structures around geolocations
    to compile real-time, location-aware disaster profiles.
    """
    # 1. Geocode location parameters
    if lat is not None and lon is not None:
        geo = await reverse_geocode(lat, lon)
    elif city:
        geo = await forward_geocode(city)
    else:
        geo = await reverse_geocode(16.5062, 80.6480)

    target_lat = geo["lat"]
    target_lon = geo["lon"]
    resolved_city = geo["city"]
    display_name = geo["display_name"].lower()

    # 2. Fetch live weather & prediction parameters
    weather_data = await get_current_weather(lat=target_lat, lon=target_lon)
    prediction = await generate_prediction(lat=target_lat, lon=target_lon)
    
    weather_main = weather_data["weather"].lower()
    temp = weather_data["temperature"]
    humidity = weather_data["humidity"]

    # 3. Retrieve nearby OSM landmarks
    osm = await fetch_nearby_resources(target_lat, target_lon)
    
    rivers = osm["rivers"]
    roads = osm["roads"]
    hospitals = osm["hospitals"]
    shelters = osm["shelters"]
    police_stations = osm["police_stations"]
    fire_stations = osm["fire_stations"]

    # 4. Resolve Dynamic Landmark Names
    nearest_river = rivers[0]["name"] if rivers else "Local Waterway Channel"
    nearest_road = roads[0]["name"] if roads else "District Bypass Road"
    nearest_hospital = hospitals[0]["name"] if hospitals else "Regional Medical Center"
    nearest_shelter = shelters[0]["name"] if shelters else "Emergency Community Shelter"
    
    nearest_locality = "Local Ward Sector"
    if roads:
        nearest_locality = roads[0]["name"]
    elif "," in geo["display_name"]:
        parts = geo["display_name"].split(",")
        if len(parts) > 1:
            nearest_locality = parts[1].strip()

    # 5. Geolocation Terrain & Climate Hazard Classification
    is_coastal = any(term in display_name or term in nearest_river.lower() for term in ["beach", "coast", "sea", "ocean", "port", "marina", "bay"])
    is_mountainous = any(term in display_name for term in ["mountain", "hill", "ghat", "ridge", "valley", "slope"])
    
    density_count = len(roads) + len(hospitals) + len(shelters)
    is_urban = density_count > 15

    # 6. Separate Hazard Models & Priority Levels
    # If only hot weather exists, display Normal / Heat Advisory and isolate flood elements
    is_heatwave = temp > 36.0 and humidity < 50

    if is_heatwave:
        hazard = "Extreme Heatwave"
        # Hazard Priority: Normal -> Heat Advisory -> Warning
        if temp > 38.0:
            risk_level = "Warning"
            headline = "Extreme Heatwave Warning"
            status_color = "red"
        else:
            risk_level = "Heat Advisory"
            headline = "Heat Advisory Active"
            status_color = "amber"
            
        description = f"High solar radiation combined with low relative humidity ({humidity}%) has triggered a heat alert in {resolved_city}."
        selection_rationale = f"Selected Extreme Heatwave because temperature ({temp}°C) exceeds 36.0°C and humidity ({humidity}%) is below 50%."
        river_level = "Live data unavailable"
        pop_at_risk = 0  # Only calculate population risk for warning-level physical disasters
        
        # Override flood predictions
        prediction["probability"] = 0
        prediction["impact"] = "Normal"
        prediction["time_remaining"] = "Monitor"
        prediction["reason"] = "Stable dry conditions. Zero flood risk resolved."

        actions = [
            {"title": "Issue Heat Advisory", "detail": "Distribute regional hydration guidelines", "type": "hospital", "priority": "Medium", "button_text": "Alert"},
            {"title": "Open Cooling Centers", "detail": f"Cooling facilities at {nearest_shelter}", "type": "shelter", "priority": "Medium", "button_text": "Open"},
            {"title": "Monitor Power Grid", "detail": "Elevated loads from cooling systems", "type": "rescue", "priority": "Low", "button_text": "Monitor"},
            {"title": "Standby Alert", "detail": "No active evacuation required", "type": "evacuate", "priority": "Low", "button_text": "Standby"}
        ]
    else:
        # Check active precipitation for flood hazards
        is_precipitation = "rain" in weather_main or "thunderstorm" in weather_main or "storm" in weather_main or "drizzle" in weather_main
        risk_level = prediction["risk_level"]

        if is_precipitation:
            if is_coastal:
                hazard = "Coastal Flooding"
                headline = "Storm Surge & Coastal Inundation Alert"
                description = f"Tidal surges and storm winds are threatening coastal areas of {resolved_city}."
                selection_rationale = "Selected Coastal Flooding because location is coastal and active rain telemetry is positive."
            elif rivers:
                hazard = "River Overflow"
                headline = "River Surge & Catchment Alert"
                description = f"Sustained weather runoff has overloaded the {nearest_river} basin near {resolved_city}."
                selection_rationale = f"Selected River Overflow because waterways ({nearest_river}) exist nearby and rain telemetry is positive."
            elif is_urban:
                hazard = "Urban Flooding"
                headline = "Subway & Underpass Inundation Warning"
                description = f"Heavy cloudbursts have exceeded storm drain capacity in the dense urban subsectors of {resolved_city}."
                selection_rationale = "Selected Urban Flooding because location is a dense urban center and rain telemetry is positive."
            elif is_mountainous:
                hazard = "Landslide Risk"
                headline = "Debris Flow & Mudslide Danger"
                description = f"High precipitation has triggered soil destabilization alerts in the mountainous terrain of {resolved_city}."
                selection_rationale = "Selected Landslide Risk because terrain is mountainous and rain telemetry is positive."
            else:
                hazard = "Severe Weather"
                headline = "Emergency Weather Alert"
                description = f"Precipitation patterns indicate rising catchment stress zones in {resolved_city}."
                selection_rationale = "Selected Severe Weather because precipitation exists but no specific terrain thresholds are met."
        else:
            hazard = "Monitoring State"
            headline = "Normal Monitoring"
            description = f"Skies are clear in {resolved_city}. Drainage and water levels remain stable."
            selection_rationale = "Selected Normal Monitoring because weather condition is clear and no hazard criteria are met."
            risk_level = "Normal"

        # Determine River Level based on severity
        river_level = "Live data unavailable"

        # Dynamic Population Risk Estimation
        # Only calculated when a genuine hazard meets or exceeds the WARNING threshold
        if risk_level in ["Warning", "Emergency"]:
            if is_urban:
                base_density = 45000
            elif density_count > 5:
                base_density = 15000
            else:
                base_density = 1500
            flood_radius_km = 2.5
            flood_area_sq_km = math.pi * (flood_radius_km ** 2)
            pop_at_risk = max(800, min(250000, int(flood_area_sq_km * base_density)))
        else:
            pop_at_risk = 0

        # Adjust status color
        if risk_level in ["Emergency", "Warning"]:
            status_color = "red"
        elif risk_level in ["Watch", "Weather Advisory"]:
            status_color = "amber"
        else:
            status_color = "emerald"

        if risk_level == "Normal":
            actions = [
                {"title": "Standby Monitoring", "detail": "Continue real-time telemetry observation", "type": "rescue", "priority": "Low", "button_text": "Monitor"},
                {"title": "Verify Telecom Networks", "detail": "Confirm communication links remain active", "type": "hospital", "priority": "Low", "button_text": "Verify"},
                {"title": "Inspect Equipment Reserves", "detail": "Check fuel reserves for backup generators", "type": "shelter", "priority": "Low", "button_text": "Inspect"},
                {"title": "Log Baseline Reports", "detail": "Document stable parameters in system database", "type": "evacuate", "priority": "Low", "button_text": "Log"}
            ]
        else:
            actions = [
                {"title": "Deploy Rescue Teams", "detail": f"Search operations along {nearest_locality}", "type": "rescue", "priority": "Critical" if risk_level == "Emergency" else "High", "button_text": "Deploy"},
                {"title": f"Alert {nearest_hospital}", "detail": "Prepare emergency wings for patient intakes", "type": "hospital", "priority": "High", "button_text": "Alert"},
                {"title": f"Open {nearest_shelter}", "detail": "Shelter capacity available for evacuees", "type": "shelter", "priority": "Medium", "button_text": "Open"},
                {"title": f"Close {nearest_road}", "detail": "Waterlogging hazard blocking passage", "type": "evacuate", "priority": "High", "button_text": "Close"}
            ]

    # Combine OSM elements into assets
    combined_assets = []
    for h in hospitals[:8]:
        combined_assets.append({
            "id": h["id"], "name": h["name"], "type": "hospital",
            "lat": h["lat"], "lon": h["lon"], "baseStatus": h["baseStatus"],
            "capacity": h["capacity"], "baseLoad": h["baseLoad"],
            "contact": h["contact"], "baseDetails": h["baseDetails"]
        })
    for s in shelters[:8]:
        combined_assets.append({
            "id": s["id"], "name": s["name"], "type": "shelter",
            "lat": s["lat"], "lon": s["lon"], "baseStatus": s["baseStatus"],
            "capacity": s["capacity"], "baseLoad": s["baseLoad"],
            "contact": s["contact"], "baseDetails": s["baseDetails"]
        })
    for p in police_stations[:8]:
        combined_assets.append({
            "id": p["id"], "name": p["name"], "type": "police",
            "lat": p["lat"], "lon": p["lon"], "baseStatus": p["baseStatus"],
            "capacity": p["capacity"], "baseLoad": p["baseLoad"],
            "contact": p["contact"], "baseDetails": p["baseDetails"]
        })
    for f in fire_stations[:8]:
        combined_assets.append({
            "id": f["id"], "name": f["name"], "type": "fire",
            "lat": f["lat"], "lon": f["lon"], "baseStatus": f["baseStatus"],
            "capacity": f["capacity"], "baseLoad": f["baseLoad"],
            "contact": f["contact"], "baseDetails": f["baseDetails"]
        })

    combined_roads = []
    for idx, rd in enumerate(roads[:5]):
        rd_lat, rd_lon = rd["lat"], rd["lon"]
        combined_roads.append({
            "step": (idx % 4) + 1,
            "label": f"{rd['name']} — Stressed",
            "coords": [[rd_lat - 0.002, rd_lon - 0.002], [rd_lat, rd_lon], [rd_lat + 0.002, rd_lon + 0.002]]
        })

    live_status = "online" if osm.get("live", True) and geo.get("live", True) else "offline"
    river_discharge = await get_river_discharge(target_lat, target_lon)

    return {
        "city": resolved_city,
        "hazard": hazard,
        "risk_level": risk_level,
        "headline": headline,
        "description": description,
        "river": nearest_river,
        "population_at_risk": pop_at_risk,
        "recommended_actions": [act["title"] for act in actions],
        "status_color": status_color,
        "assets": combined_assets,
        "roads": combined_roads,
        "actions_list": actions,
        "nearest_hospital": nearest_hospital,
        "nearest_shelter": nearest_shelter,
        "nearest_road": nearest_road,
        "nearest_locality": nearest_locality,
        "live_status": live_status,
        "lat": target_lat,
        "lon": target_lon,
        "selection_rationale": selection_rationale,
        "river_level": river_level,
        "river_discharge": river_discharge
    }
