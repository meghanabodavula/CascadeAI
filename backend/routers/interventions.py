from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from backend.schemas.api import InterventionResponse, InterventionUpdate
from backend.db.session import get_db

# ==============================================================
# Interventions API Router
# ==============================================================

router = APIRouter(prefix="/interventions", tags=["Interventions"])

@router.get("", response_model=List[InterventionResponse])
async def list_interventions(run_id: Optional[str] = Query(None), db=Depends(get_db)):
    """
    Lists AI-recommended interventions. Filterable by run_id.
    """
    # TODO: Query database in Phase 2
    return []

@router.patch("/{id}", response_model=InterventionResponse)
async def update_intervention_status(id: str, payload: InterventionUpdate, db=Depends(get_db)):
    """
    Updates the execution or approval status of an intervention.
    """
    # TODO: Update DB record in Phase 2
    from datetime import datetime
    
    return InterventionResponse(
        id=id,
        run_id="run-123",
        cascade_node_id=None,
        domain="health",
        action_type="reroute_ambulances",
        action_title="Reroute Ambulance Fleet",
        action_detail="Detailed path routing redirection",
        priority="critical",
        status=payload.status,
        ai_rationale="Avoids flooded segments.",
        estimated_impact={"effectiveness": 0.78},
        created_at=datetime.utcnow()
    )
