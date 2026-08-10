// ==============================================================
// CASCADEAI — Shared TypeScript Types
// Based on the locked architecture database schema
// ==============================================================

// ---------------------------------------------------------------
// Enums
// ---------------------------------------------------------------

export type HazardType = "flood" | "cyclone" | "earthquake" | "wildfire" | "heatwave";

export type HazardStatus = "monitoring" | "active" | "contained" | "resolved";

export type CascadeNodeState = "normal" | "stressed" | "critical" | "failed";

export type Domain =
  | "transport"
  | "health"
  | "utilities"
  | "shelter"
  | "food"
  | "emergency"
  | "comms";

export type InterventionPriority = "critical" | "high" | "medium" | "low";

export type InterventionStatus = "recommended" | "approved" | "rejected" | "executed";

export type RunStatus = "queued" | "running" | "completed" | "failed";

export type UserRole = "commander" | "analyst" | "observer";

export type AssetType =
  | "ROAD_SEGMENT"
  | "HOSPITAL"
  | "SHELTER"
  | "POWER_SUBSTATION"
  | "WATER_PUMP"
  | "FOOD_DEPOT"
  | "EMERGENCY_DEPOT"
  | "RIVER_SENSOR"
  | "INTERSECTION";

// ---------------------------------------------------------------
// Domain Entities
// ---------------------------------------------------------------

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface CityAsset {
  id: string;
  name: string;
  asset_type: AssetType;
  lat: number;
  lon: number;
  capacity: number | null;
  current_load: number;
  status: CascadeNodeState;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AssetDependency {
  id: string;
  from_asset_id: string;
  to_asset_id: string;
  dependency_type: string;
  criticality: number;
  metadata: Record<string, unknown>;
}

export interface HazardEvent {
  id: string;
  hazard_type: HazardType;
  name: string;
  severity: number; // 0.0 to 1.0
  origin_lat: number | null;
  origin_lon: number | null;
  affected_radius_km: number | null;
  status: HazardStatus;
  started_at: string;
  ended_at: string | null;
  parameters: Record<string, unknown>;
  created_by: string;
  created_at: string;
}

export interface Scenario {
  id: string;
  name: string;
  description: string | null;
  hazard_event_id: string;
  parameters: Record<string, unknown>;
  is_live: boolean;
  created_by: string;
  created_at: string;
  // Joined fields
  hazard_event?: HazardEvent;
}

export interface CascadeRun {
  id: string;
  scenario_id: string;
  status: RunStatus;
  total_nodes_affected: number;
  max_cascade_depth: number;
  overall_impact_score: number;
  ai_summary: string | null;
  started_at: string;
  completed_at: string | null;
  error_message: string | null;
}

export interface CascadeNode {
  id: string;
  run_id: string;
  asset_id: string;
  cascade_depth: number;
  state: CascadeNodeState;
  impact_score: number;
  triggered_by: string | null;
  domain: Domain | null;
  breach_reason: string | null;
  breached_at: string | null;
  created_at: string;
  // Joined fields
  asset?: CityAsset;
}

export interface Intervention {
  id: string;
  run_id: string;
  cascade_node_id: string | null;
  domain: Domain;
  action_type: string;
  action_title: string;
  action_detail: string;
  priority: InterventionPriority;
  status: InterventionStatus;
  ai_rationale: string | null;
  estimated_impact: {
    impact_description: string;
    effectiveness: number;
  };
  approved_by: string | null;
  approved_at: string | null;
  executed_at: string | null;
  created_at: string;
  // Joined fields
  cascade_node?: CascadeNode;
}

export interface SensorReading {
  id: string;
  asset_id: string;
  metric: string;
  value: number;
  recorded_at: string;
}

// ---------------------------------------------------------------
// API Response Types
// ---------------------------------------------------------------

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page?: number;
    total?: number;
    run_id?: string;
  };
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ---------------------------------------------------------------
// Graph / Map Types
// ---------------------------------------------------------------

export interface GraphNode extends CityAsset {
  state: CascadeNodeState;
  impact_score: number;
  cascade_depth: number;
  domain: Domain | null;
}

export interface GraphEdge {
  from: string;
  to: string;
  dependency_type: string;
}

export interface CascadeGraph {
  run_id: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ---------------------------------------------------------------
// UI / Store Types
// ---------------------------------------------------------------

export interface AlertItem {
  id: string;
  domain: Domain;
  message: string;
  priority: InterventionPriority;
  timestamp: string;
  run_id?: string;
}

export interface DomainSeverity {
  domain: Domain;
  state: CascadeNodeState;
  affected_count: number;
  trend: "up" | "down" | "stable";
}
