from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from typing import List
from backend.schemas.api import ScenarioCreate, ScenarioResponse
from backend.db.session import get_db
from backend.services.cascade_engine import cascade_engine

# ==============================================================
# Scenarios API Router
# ==============================================================

router = APIRouter(prefix="/scenarios", tags=["Scenarios"])

@router.post("", response_model=ScenarioResponse)
async def create_scenario(payload: ScenarioCreate, db=Depends(get_db)):
    """
    Creates a new what-if scenario.
    """
    # TODO: Persist scenario to Postgres in Phase 2
    import uuid
    from datetime import datetime
    
    return ScenarioResponse(
        id=str(uuid.uuid4()),
        name=payload.name,
        description=payload.description,
        hazard_event_id=payload.hazard_event_id,
        parameters=payload.parameters or {},
        is_live=False,
        created_at=datetime.utcnow()
    )

@router.get("", response_model=List[ScenarioResponse])
async def list_scenarios(db=Depends(get_db)):
    """
    Lists configured scenarios.
    """
    # TODO: Query DB in Phase 2
    return []

@router.post("/{id}/run")
async def execute_scenario_run(id: str, background_tasks: BackgroundTasks, db=Depends(get_db)):
    """
    Triggers a new simulation run for the given scenario ID.
    Runs simulation as a background task.
    """
    # TODO: Fetch scenario parameters from DB in Phase 2
    # For now, queue simulation execution with placeholder parameters
    run_id = "011103bd-5b73-4aab-908f-ec9a08bc99ed"
    background_tasks.add_task(cascade_engine.run_simulation, id, {})
    return {"run_id": run_id, "status": "queued"}

from pydantic import BaseModel
from backend.services.ai_service import ask_gemini

class AnalyzeRequest(BaseModel):
    rainfall: float
    riverLevel: float
    windSpeed: float
    density: str

@router.post("/analyze")
async def analyze_scenario(payload: AnalyzeRequest):
    """
    Analyzes scenario parameters and generates Gemini AI response.
    """
    params = {
        "rainfall": payload.rainfall,
        "riverLevel": payload.riverLevel,
        "windSpeed": payload.windSpeed,
        "density": payload.density
    }
    result = ai_service.generate_recommendations(params)
    return {"success": True, "data": result}

