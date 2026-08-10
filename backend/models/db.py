from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import String, Float, Boolean, DateTime, ForeignKey, JSON, Integer
from datetime import datetime
from typing import Optional, Dict, Any

# ==============================================================
# Base DB Declarative Model
# ==============================================================

class Base(DeclarativeBase):
    pass

# ---- Profiles ----
class ProfileModel(Base):
    __tablename__ = "profiles"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    full_name: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    role: Mapped[str] = mapped_column(String, default="analyst")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

# ---- City Assets ----
class CityAssetModel(Base):
    __tablename__ = "city_assets"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String)
    asset_type: Mapped[str] = mapped_column(String)
    lat: Mapped[float] = mapped_column(Float)
    lon: Mapped[float] = mapped_column(Float)
    capacity: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    current_load: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String, default="normal")
    metadata_fields: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, name="metadata")

# ---- Asset Dependencies ----
class AssetDependencyModel(Base):
    __tablename__ = "asset_dependencies"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    from_asset_id: Mapped[str] = mapped_column(String, ForeignKey("city_assets.id"))
    to_asset_id: Mapped[str] = mapped_column(String, ForeignKey("city_assets.id"))
    dependency_type: Mapped[str] = mapped_column(String)
    criticality: Mapped[float] = mapped_column(Float, default=0.5)
    metadata_fields: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, name="metadata")

# ---- Hazard Events ----
class HazardEventModel(Base):
    __tablename__ = "hazard_events"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    hazard_type: Mapped[str] = mapped_column(String)
    name: Mapped[str] = mapped_column(String)
    severity: Mapped[float] = mapped_column(Float)
    origin_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    origin_lon: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    affected_radius_km: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(String, default="active")
    started_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    parameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)

# ---- Scenarios ----
class ScenarioModel(Base):
    __tablename__ = "scenarios"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    hazard_event_id: Mapped[str] = mapped_column(String, ForeignKey("hazard_events.id"))
    parameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    is_live: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

# ---- Cascade Runs ----
class CascadeRunModel(Base):
    __tablename__ = "cascade_runs"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    scenario_id: Mapped[str] = mapped_column(String, ForeignKey("scenarios.id"))
    status: Mapped[str] = mapped_column(String, default="queued")
    total_nodes_affected: Mapped[int] = mapped_column(Integer, default=0)
    max_cascade_depth: Mapped[int] = mapped_column(Integer, default=0)
    overall_impact_score: Mapped[float] = mapped_column(Float, default=0.0)
    ai_summary: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

# ---- Cascade Nodes ----
class CascadeNodeModel(Base):
    __tablename__ = "cascade_nodes"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    run_id: Mapped[str] = mapped_column(String, ForeignKey("cascade_runs.id"))
    asset_id: Mapped[str] = mapped_column(String, ForeignKey("city_assets.id"))
    cascade_depth: Mapped[int] = mapped_column(Integer, default=0)
    state: Mapped[str] = mapped_column(String, default="normal")
    impact_score: Mapped[float] = mapped_column(Float, default=0.0)
    triggered_by: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    domain: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    breach_reason: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    breached_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

# ---- Interventions ----
class InterventionModel(Base):
    __tablename__ = "interventions"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    run_id: Mapped[str] = mapped_column(String, ForeignKey("cascade_runs.id"))
    cascade_node_id: Mapped[Optional[str]] = mapped_column(String, ForeignKey("cascade_nodes.id"), nullable=True)
    domain: Mapped[str] = mapped_column(String)
    action_type: Mapped[str] = mapped_column(String)
    action_title: Mapped[str] = mapped_column(String)
    action_detail: Mapped[str] = mapped_column(String)
    priority: Mapped[str] = mapped_column(String, default="medium")
    status: Mapped[str] = mapped_column(String, default="recommended")
    ai_rationale: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    estimated_impact: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

