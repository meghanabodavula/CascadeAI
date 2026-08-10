from fastapi import APIRouter, Query
from backend.schemas.api import WeatherResponse
from backend.services import weather_service

# ==============================================================
# Weather API Router
# GET /api/v1/weather?city=Vijayawada
# GET /api/v1/weather?lat=16.5062&lon=80.6480
# ==============================================================

router = APIRouter(prefix="/weather", tags=["Weather"])

@router.get("", response_model=WeatherResponse)
async def get_weather(
    city: str = Query(None, description="Name of the city to retrieve weather for"),
    lat: float = Query(None, description="Latitude coordinate"),
    lon: float = Query(None, description="Longitude coordinate")
):
    """
    Fetches the current weather telemetry for a specific city or coordinate location.
    """
    data = await weather_service.get_current_weather(city=city, lat=lat, lon=lon)
    return data
