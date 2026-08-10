from fastapi import APIRouter, Query
from typing import List
from backend.schemas.api import RecommendationAction
from backend.services import recommendation_service

# ==============================================================
# Recommendation Actions API Router
# GET /api/v1/actions?city=Vijayawada
# GET /api/v1/actions?lat=16.5062&lon=80.6480
# ==============================================================

router = APIRouter(prefix="/actions", tags=["Actions"])

@router.get("", response_model=List[RecommendationAction])
async def get_actions(
    city: str = Query(None, description="Name of the city to generate actions for"),
    lat: float = Query(None, description="Latitude coordinate"),
    lon: float = Query(None, description="Longitude coordinate")
):
    """
    Retrieves dynamic emergency actions based on coordinates or city weather characteristics.
    """
    data = await recommendation_service.generate_actions(city=city, lat=lat, lon=lon)
    return data
