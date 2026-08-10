from fastapi import APIRouter, Query
from backend.schemas.api import DynamicScenarioResponse
from backend.services import scenario_engine

# ==============================================================
# Dynamic Scenario API Router
# GET /api/v1/scenario?city=Vijayawada
# GET /api/v1/scenario?lat=16.5062&lon=80.6480
# ==============================================================

router = APIRouter(prefix="/scenario", tags=["Scenario"])

@router.get("", response_model=DynamicScenarioResponse)
async def get_scenario(
    city: str = Query(None, description="Name of the city to generate scenario for"),
    lat: float = Query(None, description="Latitude coordinate"),
    lon: float = Query(None, description="Longitude coordinate")
):
    """
    Generates dynamic disaster scenario summaries based on weather and geolocations.
    """
    data = await scenario_engine.generate_dynamic_scenario(city=city, lat=lat, lon=lon)
    return data
