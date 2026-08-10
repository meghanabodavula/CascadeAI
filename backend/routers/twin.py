from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.schemas.api import AssetResponse, CascadeGraphResponse, ReadingCreate
from backend.db.session import get_db

# ==============================================================
# City Twin API Router
# ==============================================================

router = APIRouter(prefix="/twin", tags=["City Digital Twin"])

@router.get("/assets", response_model=List[AssetResponse])
async def list_assets(db=Depends(get_db)):
    """
    Lists all registered city assets (e.g. substations, hospitals, roads).
    """
    # TODO: Query DB in Phase 2
    return []

@router.get("/graph", response_model=CascadeGraphResponse)
async def get_city_topology(db=Depends(get_db)):
    """
    Retrieves the complete un-simulated city topology (nodes + dependencies).
    """
    # TODO: Query DB in Phase 2
    return CascadeGraphResponse(
        run_id="",
        nodes=[],
        edges=[]
    )

@router.post("/assets/{id}/reading")
async def post_sensor_reading(id: str, payload: ReadingCreate, db=Depends(get_db)):
    """
    Posts a live sensor telemetry reading to the asset (e.g. water level).
    """
    # TODO: Persist sensor reading to TimescaleDB sensor_readings in Phase 4
    return {"status": "success", "asset_id": id, "recorded": True}
