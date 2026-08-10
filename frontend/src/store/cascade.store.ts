"use client";

import { create } from "zustand";
import type { CascadeNode, AlertItem, GraphNode, CascadeRun } from "@/types";

// ==============================================================
// CascadeAI — Global Zustand Store
// ==============================================================

interface SimulationParams {
  rainfall: number;
  riverLevel: number;
  windSpeed: number;
  density: "low" | "medium" | "high";
}

export interface Toast {
  id: string;
  message: string;
  kind: "success" | "warning" | "error" | "info";
  timestamp: number;
}

export interface AIRecommendation {
  id: string;
  priority: "low" | "medium" | "high" | "critical";
  action_title: string;
  domain: "transport" | "health" | "utilities" | "shelter" | "food" | "comms" | "emergency";
  effectiveness: number;
  expected_impact: string;
  rationale: string;
}

interface CascadeStore {
  // ---- Active simulation run ----
  activeRun: CascadeRun | null;
  setActiveRun: (run: CascadeRun | null) => void;

  // ---- Cascade graph nodes (live, updated via Supabase Realtime) ----
  nodes: Map<string, GraphNode>;
  updateNode: (node: GraphNode) => void;
  setNodes: (nodes: GraphNode[]) => void;
  clearNodes: () => void;

  // ---- Selected city asset (for map/tree inspector) ----
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;

  // ---- Alert queue (sorted by severity) ----
  alertQueue: AlertItem[];
  pushAlert: (alert: AlertItem) => void;
  clearAlerts: () => void;
  unreadAlertCount: number;
  markAlertsRead: () => void;

  // ---- Toast notifications ----
  toastQueue: Toast[];
  pushToast: (message: string, kind?: "success" | "warning" | "error" | "info") => void;
  dismissToast: (id: string) => void;

  // ---- Map viewport ----
  mapCenter: [number, number];
  mapZoom: number;
  setMapViewport: (center: [number, number], zoom: number) => void;

  // ---- Simulation State (Phase 3) ----
  simulationStep: number;
  isSimulating: boolean;
  simulationParams: SimulationParams;
  setSimulationParams: (params: Partial<SimulationParams>) => void;
  setSimulationStep: (step: number) => void;
  setIsSimulating: (isSimulating: boolean) => void;
  resetSimulation: () => void;
  selectedHazard: "river_flood" | "urban_flood" | "cyclone" | "heatwave" | "dam_failure";
  setSelectedHazard: (hazard: "river_flood" | "urban_flood" | "cyclone" | "heatwave" | "dam_failure") => void;

  // ---- Telemetry & Scenario Single Source of Truth ----
  weatherData: any | null;
  predictionData: any | null;
  scenarioData: any | null;
  actionsData: any[] | null;
  isTelemetryLoading: boolean;
  telemetryError: string | null;
  refreshTelemetry: (city?: string, coords?: { lat: number; lon: number } | null) => Promise<void>;
  operatingMode: "live" | "simulation";
  setOperatingMode: (mode: "live" | "simulation") => void;
}

export const useCascadeStore = create<CascadeStore>((set, get) => ({
  // ---- Active run ----
  activeRun: null,
  setActiveRun: (run) => set({ activeRun: run }),

  // ---- Cascade nodes ----
  nodes: new Map(),
  updateNode: (node) =>
    set((state) => {
      const updated = new Map(state.nodes);
      updated.set(node.id, node);
      return { nodes: updated };
    }),
  setNodes: (nodes) =>
    set({ nodes: new Map(nodes.map((n) => [n.id, n])) }),
  clearNodes: () => set({ nodes: new Map() }),

  // ---- Selected node ----
  selectedNodeId: null,
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  // ---- Alert queue ----
  alertQueue: [],
  unreadAlertCount: 0,
  pushAlert: (alert) =>
    set((state) => ({
      alertQueue: [alert, ...state.alertQueue].slice(0, 50), // cap at 50
      unreadAlertCount: state.unreadAlertCount + 1,
    })),
  clearAlerts: () => set({ alertQueue: [], unreadAlertCount: 0 }),
  markAlertsRead: () => set({ unreadAlertCount: 0 }),

  // ---- Toast notifications ----
  toastQueue: [],
  pushToast: (message, kind = "info") =>
    set((state) => ({
      toastQueue: [
        ...state.toastQueue,
        { id: Math.random().toString(), message, kind, timestamp: Date.now() },
      ].slice(-5), // keep max 5 toasts
    })),
  dismissToast: (id) =>
    set((state) => ({
      toastQueue: state.toastQueue.filter((t) => t.id !== id),
    })),

  // ---- Map viewport (default: Vijayawada, India) ----
  mapCenter: [16.5062, 80.6480],
  mapZoom: 13,

  setMapViewport: (center, zoom) =>
    set((state) => {
      if (
        !center ||
        center.length < 2 ||
        center[0] === undefined ||
        center[0] === null ||
        isNaN(center[0]) ||
        center[1] === undefined ||
        center[1] === null ||
        isNaN(center[1])
      ) {
        console.warn("Invalid LatLng coordinates passed to setMapViewport. Preserving current mapCenter:", state.mapCenter);
        return {};
      }
      return { mapCenter: center, mapZoom: zoom };
    }),

  // ---- Simulation State ----
  simulationStep: 0,
  isSimulating: false,
  simulationParams: {
    rainfall: 120,
    riverLevel: 3.5,
    windSpeed: 45,
    density: "medium",
  },
  setSimulationParams: (params) =>
    set((state) => ({
      simulationParams: { ...state.simulationParams, ...params },
    })),
  setSimulationStep: (step) => set({ simulationStep: step }),
  setIsSimulating: (isSimulating) => set({ isSimulating }),
  selectedHazard: "river_flood",
  setSelectedHazard: (hazard) => set({ selectedHazard: hazard }),

  // ---- Telemetry & Scenario Single Source of Truth ----
  weatherData: null,
  predictionData: null,
  scenarioData: null,
  actionsData: null,
  isTelemetryLoading: false,
  telemetryError: null,

  refreshTelemetry: async (city, coords) => {
    set({ isTelemetryLoading: true, telemetryError: null });
    const token = localStorage.getItem("cascade_token") || "Viewer";
    const headers = { "Authorization": `Bearer ${token}` };

    let queryStr = "";
    if (coords) {
      queryStr = `lat=${coords.lat}&lon=${coords.lon}`;
    } else if (city) {
      queryStr = `city=${encodeURIComponent(city)}`;
    } else {
      // Use mapCenter from store state
      const state = get();
      queryStr = `lat=${state.mapCenter[0]}&lon=${state.mapCenter[1]}`;
    }

    try {
      // 1. Scenario (includes coordinates and assets)
      const scenarioRes = await fetch(`http://localhost:8000/api/v1/scenario?${queryStr}`, { headers });
      if (!scenarioRes.ok) throw new Error("Scenario Service offline");
      const scenarioVal = await scenarioRes.json();
      
      const syncQueryStr = `lat=${scenarioVal.lat}&lon=${scenarioVal.lon}`;

      // 2. Weather
      const weatherRes = await fetch(`http://localhost:8000/api/v1/weather?${syncQueryStr}`, { headers });
      if (!weatherRes.ok) throw new Error("Weather Service offline");
      const weatherVal = await weatherRes.json();

      // 3. Prediction
      const predictionRes = await fetch(`http://localhost:8000/api/v1/prediction?${syncQueryStr}`, { headers });
      if (!predictionRes.ok) throw new Error("Prediction Service offline");
      const predictionVal = await predictionRes.json();

      // 4. Actions
      const actionsRes = await fetch(`http://localhost:8000/api/v1/actions?${syncQueryStr}`, { headers });
      if (!actionsRes.ok) throw new Error("Actions Service offline");
      const actionsVal = await actionsRes.json();

      set({
        scenarioData: scenarioVal,
        weatherData: weatherVal,
        predictionData: predictionVal,
        actionsData: actionsVal,
        mapCenter: [scenarioVal.lat, scenarioVal.lon],
        mapZoom: 13,
        isTelemetryLoading: false
      });
    } catch (err: any) {
      set({
        telemetryError: err.message,
        isTelemetryLoading: false
      });
      get().pushToast(err.message, "error");
    }
  },

  operatingMode: "live",
  setOperatingMode: (mode) => set({ operatingMode: mode }),

  resetSimulation: () =>
    set({
      simulationStep: 0,
      isSimulating: false,
      alertQueue: [],
      unreadAlertCount: 0,
      toastQueue: [],
    }),
}));


// ==============================================================
// Simulation-driven domain KPI data
// Each step in the simulation cascades consequences to domains.
// Step 0 = baseline. Steps 1–5 = progressive cascade stages.
// ==============================================================

export interface DomainKPI {
  domain: "transport" | "health" | "utilities" | "shelter" | "food" | "comms";
  state: "normal" | "stressed" | "critical" | "failed";
  affectedCount: number;
  capacityUsage: number;
}

/** 6 steps × 6 domains — each step row is the full domain KPI snapshot */
const SIMULATION_KPI_FRAMES: DomainKPI[][] = [
  // Step 0 — baseline / idle
  [
    { domain: "transport",  state: "normal",   affectedCount: 0, capacityUsage: 0.18 },
    { domain: "health",     state: "normal",   affectedCount: 0, capacityUsage: 0.41 },
    { domain: "utilities",  state: "normal",   affectedCount: 0, capacityUsage: 0.29 },
    { domain: "shelter",    state: "normal",   affectedCount: 0, capacityUsage: 0.22 },
    { domain: "food",       state: "normal",   affectedCount: 0, capacityUsage: 0.30 },
    { domain: "comms",      state: "normal",   affectedCount: 0, capacityUsage: 0.15 },
  ],
  // Step 1 — Heavy Rain Peak → early transport stress
  [
    { domain: "transport",  state: "stressed", affectedCount: 2, capacityUsage: 0.52 },
    { domain: "health",     state: "normal",   affectedCount: 0, capacityUsage: 0.44 },
    { domain: "utilities",  state: "normal",   affectedCount: 0, capacityUsage: 0.31 },
    { domain: "shelter",    state: "normal",   affectedCount: 0, capacityUsage: 0.25 },
    { domain: "food",       state: "normal",   affectedCount: 0, capacityUsage: 0.30 },
    { domain: "comms",      state: "normal",   affectedCount: 0, capacityUsage: 0.18 },
  ],
  // Step 2 — River Overflow → widespread road closures
  [
    { domain: "transport",  state: "critical", affectedCount: 5, capacityUsage: 0.74 },
    { domain: "health",     state: "stressed", affectedCount: 1, capacityUsage: 0.58 },
    { domain: "utilities",  state: "stressed", affectedCount: 1, capacityUsage: 0.55 },
    { domain: "shelter",    state: "stressed", affectedCount: 2, capacityUsage: 0.61 },
    { domain: "food",       state: "normal",   affectedCount: 1, capacityUsage: 0.38 },
    { domain: "comms",      state: "normal",   affectedCount: 0, capacityUsage: 0.22 },
  ],
  // Step 3 — Road Closures → ambulance delays, shelter influx
  [
    { domain: "transport",  state: "critical", affectedCount: 7, capacityUsage: 0.83 },
    { domain: "health",     state: "critical", affectedCount: 3, capacityUsage: 0.72 },
    { domain: "utilities",  state: "stressed", affectedCount: 1, capacityUsage: 0.60 },
    { domain: "shelter",    state: "critical", affectedCount: 4, capacityUsage: 0.79 },
    { domain: "food",       state: "stressed", affectedCount: 2, capacityUsage: 0.52 },
    { domain: "comms",      state: "stressed", affectedCount: 1, capacityUsage: 0.44 },
  ],
  // Step 4 — Ambulance Delay + Power Substation Failure
  [
    { domain: "transport",  state: "failed",   affectedCount: 9, capacityUsage: 0.95 },
    { domain: "health",     state: "critical", affectedCount: 5, capacityUsage: 0.88 },
    { domain: "utilities",  state: "critical", affectedCount: 3, capacityUsage: 0.91 },
    { domain: "shelter",    state: "critical", affectedCount: 6, capacityUsage: 0.87 },
    { domain: "food",       state: "critical", affectedCount: 3, capacityUsage: 0.68 },
    { domain: "comms",      state: "stressed", affectedCount: 2, capacityUsage: 0.55 },
  ],
  // Step 5 — Simulation Complete / Peak impact
  [
    { domain: "transport",  state: "failed",   affectedCount: 11, capacityUsage: 0.98 },
    { domain: "health",     state: "failed",   affectedCount: 7,  capacityUsage: 0.96 },
    { domain: "utilities",  state: "critical", affectedCount: 4,  capacityUsage: 0.94 },
    { domain: "shelter",    state: "failed",   affectedCount: 8,  capacityUsage: 0.97 },
    { domain: "food",       state: "critical", affectedCount: 5,  capacityUsage: 0.82 },
    { domain: "comms",      state: "critical", affectedCount: 3,  capacityUsage: 0.71 },
  ],
];

/** Summary KPIs (total nodes, max depth, impact score) per simulation step */
export const SIMULATION_SUMMARY_FRAMES = [
  { totalNodes: 0,  maxDepth: 0, impactScore: 0.00, confidence: 0  },
  { totalNodes: 2,  maxDepth: 1, impactScore: 0.12, confidence: 65 },
  { totalNodes: 10, maxDepth: 2, impactScore: 0.34, confidence: 72 },
  { totalNodes: 17, maxDepth: 3, impactScore: 0.55, confidence: 78 },
  { totalNodes: 26, maxDepth: 4, impactScore: 0.72, confidence: 84 },
  { totalNodes: 38, maxDepth: 5, impactScore: 0.91, confidence: 91 },
];

/** Returns the domain KPI snapshot for the given simulation step */
export function getDomainKPIsForStep(step: number): DomainKPI[] {
  const clampedStep = Math.min(step, SIMULATION_KPI_FRAMES.length - 1);
  return SIMULATION_KPI_FRAMES[clampedStep];
}

/** Alert messages injected at each simulation step (Plain English) */
export const SIMULATION_ALERTS: AlertItem[] = [
  {
    id: "sim-alert-1",
    domain: "transport",
    message: "Heavy rainfall is starting. Roads in low-lying areas are getting waterlogged.",
    priority: "medium",
    timestamp: new Date().toISOString(),
  },
  {
    id: "sim-alert-2",
    domain: "transport",
    message: "River water is rising quickly. Main road closed due to flooding.",
    priority: "high",
    timestamp: new Date().toISOString(),
  },
  {
    id: "sim-alert-3",
    domain: "health",
    message: "Ambulance routes are delayed. Hospitals are receiving more patients.",
    priority: "critical",
    timestamp: new Date().toISOString(),
  },
  {
    id: "sim-alert-4",
    domain: "utilities",
    message: "Some areas may lose electricity as water reaches the power substation.",
    priority: "critical",
    timestamp: new Date().toISOString(),
  },
  {
    id: "sim-alert-5",
    domain: "health",
    message: "City update complete: 38 places affected. Emergency teams deployed.",
    priority: "critical",
    timestamp: new Date().toISOString(),
  },
];


const STEP_RECOMMENDATIONS: Record<number, AIRecommendation[]> = {
  0: [
    {
      id: "rec-0-1",
      priority: "low",
      action_title: "Pre-position Emergency Response Teams",
      domain: "emergency",
      effectiveness: 85,
      expected_impact: "Response times below 10 mins",
      rationale: "Planning deployments ahead coordinates centers before cell networks congest.",
    },
    {
      id: "rec-0-2",
      priority: "low",
      action_title: "Check Auxiliary Power Generators",
      domain: "utilities",
      effectiveness: 90,
      expected_impact: "Zero transition delay on grid failures",
      rationale: "Verifying systems beforehand avoids emergency backup delay later.",
    }
  ],
  1: [
    {
      id: "rec-1-1",
      priority: "medium",
      action_title: "Activate Low-Lying Drainage Pumps",
      domain: "utilities",
      effectiveness: 82,
      expected_impact: "30% reduction in subway flooding",
      rationale: "Starting pumps early stops early waterlog from turning into critical blocks.",
    },
    {
      id: "rec-1-2",
      priority: "medium",
      action_title: "Deploy Mobile Flood Barriers to Krishnalanka",
      domain: "shelter",
      effectiveness: 88,
      expected_impact: "Protects 1,200 riverside homes",
      rationale: "Reinforces vulnerable low-lying river banks ahead of the overflow peak.",
    }
  ],
  2: [
    {
      id: "rec-2-1",
      priority: "high",
      action_title: "Close Submerged Highway Subways",
      domain: "transport",
      effectiveness: 92,
      expected_impact: "Prevents stranded civilian & emergency vehicles",
      rationale: "Water has exceeded safe driving limits. Redirects main transport routes.",
    },
    {
      id: "rec-2-2",
      priority: "medium",
      action_title: "Pre-allocate Patamata Community Shelter Beds",
      domain: "shelter",
      effectiveness: 80,
      expected_impact: "Immediate shelter for 400 evacuees",
      rationale: "Zone B evacuations are starting. Directing staff resources to Patamata hall.",
    }
  ],
  3: [
    {
      id: "rec-3-1",
      priority: "critical",
      action_title: "Reroute Ambulance Corridor via Northern Bypass",
      domain: "health",
      effectiveness: 94,
      expected_impact: "Restores transit response velocity to GGH",
      rationale: "Primary ambulance route is blocked. Rerouting via elevated bypass saves lives.",
    },
    {
      id: "rec-3-2",
      priority: "high",
      action_title: "Dispatch Traffic Police to Northern Bypass",
      domain: "transport",
      effectiveness: 78,
      expected_impact: "Clears gridlock congestion by 40%",
      rationale: "Traffic diverting to the bypass requires manual signaling to stay flowing.",
    }
  ],
  4: [
    {
      id: "rec-4-1",
      priority: "critical",
      action_title: "Deploy Emergency Fuel to NRI Hospital Generator",
      domain: "health",
      effectiveness: 96,
      expected_impact: "Sustains life support & ICU operations for 120 patients",
      rationale: "Autonagar power grid trip cut main feed. Generator fuel must remain topped up.",
    },
    {
      id: "rec-4-2",
      priority: "critical",
      action_title: "Isolate Damaged Grid Circuit at Governorpet",
      domain: "utilities",
      effectiveness: 90,
      expected_impact: "Prevents full grid collapse across central districts",
      rationale: "Transformer failure has occurred. Isolation stops the cascade.",
    }
  ],
  5: [
    {
      id: "rec-5-1",
      priority: "critical",
      action_title: "Open Backup Shelter at Vijayawada Stadium",
      domain: "shelter",
      effectiveness: 98,
      expected_impact: "Safely houses 500+ overflow evacuees",
      rationale: "Patamata shelter has exceeded 99% capacity. Stadium provides immediate scale.",
    },
    {
      id: "rec-5-2",
      priority: "high",
      action_title: "Distribute Water Purification Kits & Dry Rations",
      domain: "food",
      effectiveness: 85,
      expected_impact: "Prevents disease spread among 2,000 evacuees",
      rationale: "Water supply lines are contaminated by overflow. Clean water is the top priority.",
    }
  ],
};

export function getAIRecommendationsForStep(step: number): AIRecommendation[] {
  const clampedStep = Math.min(step, 5);
  return STEP_RECOMMENDATIONS[clampedStep] || [];
}
