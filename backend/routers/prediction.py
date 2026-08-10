from fastapi import APIRouter, Query
from backend.schemas.api import PredictionResponse
from backend.services import prediction_service

# ==============================================================
# Prediction API Router
# GET /api/v1/prediction?city=Vijayawada
# GET /api/v1/prediction?lat=16.5062&lon=80.6480
# ==============================================================

router = APIRouter(prefix="/prediction", tags=["Prediction"])

@router.get("", response_model=PredictionResponse)
async def get_prediction(
    city: str = Query(None, description="Name of the city to calculate prediction for"),
    lat: float = Query(None, description="Latitude coordinate"),
    lon: float = Query(None, description="Longitude coordinate")
):
    """
    Generates dynamic flood risk predictions based on live weather coordinates.
    """
    data = await prediction_service.generate_prediction(city=city, lat=lat, lon=lon)
    return data
