from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
from datetime import datetime

# ==============================================================
# CASCADEAI — FastAPI Pydantic API Schemas
# ==============================================================

class HazardCreate(BaseModel):
    hazard_type: str = Field(..., description="Type of hazard, e.g. flood")
    name: str = Field(..., description="Name of the disaster event")
    severity: float = Field(..., ge=0.0, le=1.0, description="Normalized severity level from 0 to 1")
    origin_lat: Optional[float] = None
    origin_lon: Optional[float] = None
    affected_radius_km: Optional[float] = None
    parameters: Optional[Dict[str, Any]] = None

class HazardResponse(BaseModel):
    id: str
    hazard_type: str
    name: str
    severity: float
    status: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    parameters: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

class ScenarioCreate(BaseModel):
    name: str
    description: Optional[str] = None
    hazard_event_id: str
    parameters: Optional[Dict[str, Any]] = None

class ScenarioResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    hazard_event_id: str
    parameters: Dict[str, Any]
    is_live: bool
    created_at: datetime

    class Config:
        from_attributes = True

class RunResponse(BaseModel):
    id: str
    scenario_id: str
    status: str
    total_nodes_affected: int
    max_cascade_depth: int
    overall_impact_score: float
    ai_summary: Optional[str]
    started_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True

class GraphNodeResponse(BaseModel):
    id: str
    name: str
    asset_type: str
    lat: float
    lon: float
    state: str
    impact_score: float
    cascade_depth: int
    domain: Optional[str]

class GraphEdgeResponse(BaseModel):
    from_node: str = Field(..., alias="from")
    to_node: str = Field(..., alias="to")
    dependency_type: str

    class Config:
        populate_by_name = True

class CascadeGraphResponse(BaseModel):
    run_id: str
    nodes: List[GraphNodeResponse]
    edges: List[GraphEdgeResponse]

class InterventionUpdate(BaseModel):
    status: str = Field(..., pattern="^(recommended|approved|rejected|executed)$")

class InterventionResponse(BaseModel):
    id: str
    run_id: str
    cascade_node_id: Optional[str]
    domain: str
    action_type: str
    action_title: str
    action_detail: str
    priority: str
    status: str
    ai_rationale: Optional[str]
    estimated_impact: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

class AssetResponse(BaseModel):
    id: str
    name: str
    asset_type: str
    lat: float
    lon: float
    capacity: Optional[float]
    current_load: float
    status: str
    metadata: Dict[str, Any]

    class Config:
        from_attributes = True

class ReadingCreate(BaseModel):
    metric: str
    value: float

class WeatherResponse(BaseModel):
    city: str
    temperature: float
    humidity: int
    wind_speed: float
    weather: str
    description: str
    icon: str
    lat: float
    lon: float

class PredictionResponse(BaseModel):
    probability: int
    confidence: int
    impact: str
    time_remaining: str
    reason: str

class DynamicScenarioResponse(BaseModel):
    city: str
    hazard: str
    risk_level: str
    headline: str
    description: str
    river: str
    population_at_risk: int
    recommended_actions: List[str]
    status_color: str
    assets: Optional[List[dict]] = None
    roads: Optional[List[dict]] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    selection_rationale: Optional[str] = None
    river_level: Optional[str] = None

class RecommendationAction(BaseModel):
    title: str
    detail: str
    type: str
    priority: str
    button_text: str
