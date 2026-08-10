from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.schemas.api import HazardCreate, HazardResponse
from backend.db.session import get_db

# ==============================================================
# Hazards API Router
# ==============================================================

router = APIRouter(prefix="/hazards", tags=["Hazards"])

@router.post("", response_model=HazardResponse)
async def create_hazard(payload: HazardCreate, db=Depends(get_db)):
    """
    Creates a new hazard event.
    """
    # TODO: Persist to Postgres in Phase 2
    # Mocking successful creation response
    import uuid
    from datetime import datetime
    
    return HazardResponse(
        id=str(uuid.uuid4()),
        hazard_type=payload.hazard_type,
        name=payload.name,
        severity=payload.severity,
        status="active",
        started_at=datetime.utcnow(),
        parameters=payload.parameters or {},
        created_at=datetime.utcnow()
    )

@router.get("", response_model=List[HazardResponse])
async def list_hazards(db=Depends(get_db)):
    """
    Lists active hazard events.
    """
    # TODO: Fetch from database in Phase 2
    return []

@router.get("/{id}", response_model=HazardResponse)
async def get_hazard(id: str, db=Depends(get_db)):
    """
    Gets details of a single hazard event.
    """
    # TODO: Implement lookups in database in Phase 2
    raise HTTPException(status_code=404, detail="Hazard event not found")
