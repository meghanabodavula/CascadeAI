from fastapi import APIRouter, Depends, HTTPException
from backend.schemas.api import RunResponse, CascadeGraphResponse
from backend.db.session import get_db

# ==============================================================
# Simulation Runs API Router
# ==============================================================

router = APIRouter(prefix="/runs", tags=["Simulation Runs"])

@router.get("/{id}", response_model=RunResponse)
async def get_run_status(id: str, db=Depends(get_db)):
    """
    Fetches the status and high-level summary of a cascade simulation run.
    """
    # TODO: Query database in Phase 2
    from datetime import datetime
    
    return RunResponse(
        id=id,
        scenario_id="scenario-123",
        status="completed",
        total_nodes_affected=17,
        max_cascade_depth=4,
        overall_impact_score=0.72,
        ai_summary="Storm surge overflowed Adyar river. Sector A roads closed, leading to transport network impairment.",
        started_at=datetime.utcnow(),
        completed_at=datetime.utcnow()
    )

@router.get("/{id}/graph", response_model=CascadeGraphResponse)
async def get_cascade_graph(id: str, db=Depends(get_db)):
    """
    Retrieves the complete graph snapshot (nodes + edges with states) for map rendering.
    """
    # TODO: Query cascade_nodes table and build structure in Phase 2
    return CascadeGraphResponse(
        run_id=id,
        nodes=[],
        edges=[]
    )
