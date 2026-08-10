import httpx
import logging
from fastapi import HTTPException

# ==============================================================
# Weather Service — Integrates with Open-Meteo Weather API
# Supports query by city name or coordinate geolocations
# Requires no API keys.
# ==============================================================

logger = logging.getLogger("cascadeai")

async def get_current_weather(city: str = None, lat: float = None, lon: float = None) -> dict:
    """
    Fetches the current weather data for the specified city name or coordinate pair using Open-Meteo.
    """
    # If city is provided but lat/lon is not, use geocoding to resolve coordinates first
    if (lat is None or lon is None) and city:
        from backend.services.geocoding_service import forward_geocode
        try:
            geo = await forward_geocode(city)
            lat = geo["lat"]
            lon = geo["lon"]
        except Exception as e:
            logger.warning(f"Geocoding failed for weather lookup: {e}")
            raise HTTPException(
                status_code=404,
                detail=f"Location not found"
            )
            
    if lat is None or lon is None:
        # Default fallback coords (Vijayawada)
        lat = 16.5062
        lon = 80.6480

    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,precipitation,rain,showers,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
        "timezone": "auto"
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params)
            
        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=f"Open-Meteo API returned unexpected status code {response.status_code}."
            )
            
        data = response.json()
        current = data.get("current", {})
        
        # Map weather code to description
        weather_code = current.get("weather_code", 0)
        weather_desc = get_weather_description(weather_code)
        
        resolved_city = city or f"Coord: {round(lat, 4)}, {round(lon, 4)}"
        
        return {
            "city": resolved_city,
            "temperature": float(current.get("temperature_2m", 28.5)),
            "humidity": int(current.get("relative_humidity_2m", 82)),
            "wind_speed": float(current.get("wind_speed_10m", 4.5)),
            "precipitation": float(current.get("precipitation", 0.0)),
            "rain": float(current.get("rain", 0.0)),
            "showers": float(current.get("showers", 0.0)),
            "weather": "Rain" if current.get("precipitation", 0.0) > 0.0 else "Clear",
            "description": weather_desc,
            "icon": "10d" if current.get("precipitation", 0.0) > 0.0 else "01d",
            "lat": float(lat),
            "lon": float(lon)
        }
    except Exception as exc:
        logger.warning(f"Open-Meteo API failed: {exc}.")
        raise HTTPException(
            status_code=503,
            detail="Live weather telemetry data is currently unavailable"
        )

def get_weather_description(code: int) -> str:
    mapping = {
        0: "Clear sky",
        1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
        45: "Fog", 48: "Depositing rime fog",
        51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
        56: "Light freezing drizzle", 57: "Dense freezing drizzle",
        61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
        66: "Light freezing rain", 67: "Heavy freezing rain",
        71: "Slight snow fall", 73: "Moderate snow fall", 75: "Heavy snow fall",
        77: "Snow grains",
        80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
        85: "Slight snow showers", 86: "Heavy snow showers",
        95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail"
    }
    return mapping.get(code, "Clear")
