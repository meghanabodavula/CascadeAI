from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel
from backend.services import ai_service

# ==============================================================
# AI Assistant API Router
# POST /api/v1/assistant/ask?city=Vijayawada
# POST /api/v1/assistant/ask?lat=16.5062&lon=80.6480
# ==============================================================

router = APIRouter(prefix="/assistant", tags=["Assistant"])

class AssistantQuery(BaseModel):
    query: str

@router.post("/ask")
async def ask_assistant(
    payload: AssistantQuery,
    city: str = Query(None, description="Target city context for AI response"),
    lat: float = Query(None, description="Latitude coordinate"),
    lon: float = Query(None, description="Longitude coordinate")
):
    """
    Interfaces with the Gemini Consequence Engine to evaluate queries and return responses.
    """
    try:
        response_text = await ai_service.ask_gemini(payload.query, city=city, lat=lat, lon=lon)
        return {"response": response_text}
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"AI Engine failed to resolve query: {str(exc)}"
        )
