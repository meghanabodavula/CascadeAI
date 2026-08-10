"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Waves, AlertTriangle, Shield, Layers, ChevronDown, ChevronUp,
  Clock, Cpu, Sparkles, Activity, Compass, AlertCircle, Loader2
} from "lucide-react";
import { useCascadeStore, SIMULATION_SUMMARY_FRAMES } from "@/store/cascade.store";

// Client-side dynamic import for Leaflet map canvas
const MapContainer = dynamic(
  () => import("@/components/map/MapContainer").then((m) => m.MapContainer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#060a12] rounded-3xl">
        <p className="text-sm font-semibold text-slate-400">Loading Map Viewport…</p>
      </div>
    ),
  }
);

type HazardType = "river_flood" | "urban_flood" | "cyclone" | "heatwave" | "dam_failure";

export default function MapPage() {
  const {
    simulationStep,
    isSimulating,
    weatherData,
    predictionData,
    scenarioData,
    actionsData,
    isTelemetryLoading,
    telemetryError,
    refreshTelemetry,
    operatingMode,
    setOperatingMode,
    setSimulationStep,
    setIsSimulating,
    resetSimulation,
    pushToast,
    selectedHazard,
    setSelectedHazard
  } = useCascadeStore();

  const [showDetails, setShowDetails] = useState(false);
  const [activeLayers, setActiveLayers] = useState<string[]>(["flood", "roads"]);

  // Local Wizard Simulation states
  const [simState, setSimState] = useState<"idle" | "running" | "completed">("idle");
  const [simStep, setSimStep] = useState(0);

  const summary = SIMULATION_SUMMARY_FRAMES[Math.min(simulationStep, SIMULATION_SUMMARY_FRAMES.length - 1)];

  const [lastUpdated, setLastUpdated] = useState<string>("");

  // Sync telemetry refresh if data is completely missing
  useEffect(() => {
    if (!scenarioData) {
      refreshTelemetry();
    }
  }, []);

  // Update lastUpdated timestamp when weatherData updates
  useEffect(() => {
    if (weatherData) {
      setLastUpdated(new Date().toLocaleTimeString());
    }
  }, [weatherData]);

  // Set up polling interval for live mode telemetry refresh
  useEffect(() => {
    const interval = setInterval(() => {
      if (operatingMode === "live") {
        refreshTelemetry();
      }
    }, 30000); // 30 second polling
    return () => clearInterval(interval);
  }, [operatingMode, refreshTelemetry]);

  // Mode validation
  const isNormal = !operatingMode && (!scenarioData || scenarioData.hazard === "Monitoring State" || scenarioData.risk_level === "Normal");
  const isTelemetryOffline = !!telemetryError || !weatherData || weatherData.description.includes("Live data temporarily unavailable");
  
  // Separate Live Monitoring Mode from Simulation Mode based on state
  const isSimulatingMode = operatingMode === "simulation";

  const displayTemperature = (isSimulatingMode && simState !== "idle") 
    ? (selectedHazard === "heatwave" 
        ? (simulationStep === 0 ? 34.0 : simulationStep === 1 ? 38.0 : simulationStep === 2 ? 41.5 : simulationStep === 3 ? 44.0 : simulationStep === 4 ? 46.5 : 48.0)
        : 28.0)
    : (weatherData?.temperature || 28.0);

  const displayWindSpeed = (isSimulatingMode && simState !== "idle")
    ? (selectedHazard === "cyclone"
        ? (simulationStep === 0 ? 4.5 : simulationStep === 1 ? 12.0 : simulationStep === 2 ? 22.5 : simulationStep === 3 ? 35.0 : simulationStep === 4 ? 48.5 : 55.0)
        : 4.5)
    : (weatherData?.wind_speed || 4.5);

  const displayRiverLevel = (isSimulatingMode && simState !== "idle")
    ? ((selectedHazard === "river_flood" || selectedHazard === "dam_failure")
        ? (simulationStep === 0 ? "+1.20m (Stable)" : simulationStep === 1 ? "+1.80m (Rising)" : simulationStep === 2 ? "+2.90m (Rising)" : simulationStep === 3 ? "+3.80m (High)" : simulationStep === 4 ? "+4.70m (Critical)" : "+5.40m (Emergency Peak)")
        : "+1.20m (Stable)")
    : (scenarioData?.river_level || "0.00m (Stable)");

  // Derive display values based on active mode
  const displayHazardName = (isSimulatingMode && simState !== "idle")
    ? (selectedHazard === "river_flood" ? (simulationStep === 0 ? "Monitoring State" : simulationStep === 1 ? "Heavy Rain / Flood Watch" : simulationStep === 2 ? "River Flood / River Rising" : simulationStep === 3 ? "River Flood" : simulationStep === 4 ? "River Flood Emergency" : "River Flood") :
       selectedHazard === "urban_flood" ? (simulationStep === 0 ? "Monitoring State" : simulationStep === 1 ? "Cloudburst / Flood Watch" : simulationStep === 2 ? "Urban Flood / Runoff Surge" : simulationStep === 3 ? "Urban Flood" : simulationStep === 4 ? "Urban Flood Emergency" : "Urban Flood") :
       selectedHazard === "cyclone" ? (simulationStep === 0 ? "Monitoring State" : simulationStep === 1 ? "Gale Winds / Cyclone Watch" : simulationStep === 2 ? "Storm Surge / Inflow" : simulationStep === 3 ? "Cyclone Warning" : simulationStep === 4 ? "Cyclone Emergency" : "Cyclone Peak Impact") :
       selectedHazard === "heatwave" ? (simulationStep === 0 ? "Monitoring State" : simulationStep === 1 ? "Heat Climbing / Heat Watch" : simulationStep === 2 ? "Heatwave / Grid Stress" : simulationStep === 3 ? "Extreme Heatwave" : simulationStep === 4 ? "Heatwave Emergency" : "Heatwave Peak Impact") :
       (simulationStep === 0 ? "Monitoring State" : simulationStep === 1 ? "Breach Alarm / Dam Watch" : simulationStep === 2 ? "Surge Wave / Water Release" : simulationStep === 3 ? "Dam Inundation" : simulationStep === 4 ? "Dam Inundation Emergency" : "Dam Breach Peak Impact"))
    : (scenarioData?.hazard || "Severe Weather");

  const displayRiskLevel = (isSimulatingMode && simState !== "idle") 
    ? (simulationStep === 0 ? "Normal" : simulationStep === 1 ? "Watch" : simulationStep === 2 ? "Advisory" : simulationStep === 3 ? "Warning" : "Emergency") 
    : (scenarioData?.risk_level || "Normal");

  const displayStatusColor = (isSimulatingMode && simState !== "idle")
    ? (simulationStep === 0 ? "emerald" : simulationStep <= 2 ? "amber" : "red")
    : (scenarioData?.status_color || "emerald");
  
  // Overlays and alerts only appear during simulation mode under active warning/emergency
  const isEmergencyActive = isSimulatingMode 
    ? (simState !== "idle" && simulationStep >= 2)
    : (predictionData && (predictionData.impact === "High" || predictionData.impact === "Critical"));

  const basePopulation = (scenarioData?.population_at_risk && scenarioData.population_at_risk > 0)
    ? scenarioData.population_at_risk
    : 45000;

  const getSimulatedAtRisk = (hazard: HazardType, step: number) => {
    if (hazard === "heatwave") return 0;
    
    let multiplier = 1.0;
    if (hazard === "urban_flood") multiplier = 0.7;
    else if (hazard === "cyclone") multiplier = 1.2;
    else if (hazard === "dam_failure") multiplier = 2.5;

    const base = basePopulation * multiplier;
    if (step === 0) return Math.round(base * 0.05);
    if (step === 1) return Math.round(base * 0.05); // near 0
    if (step === 2) return Math.round(base * 0.20); // > 0
    if (step === 3) return Math.round(base * 0.50);
    if (step === 4) return Math.round(base * 0.80);
    return Math.round(base * 1.0); // Peak scenario value
  };

  const atRiskCount = isSimulatingMode
    ? (simState === "idle" ? 0 : getSimulatedAtRisk(selectedHazard, simulationStep))
    : (isNormal ? 0 : (scenarioData?.population_at_risk || 0));

  // Derived simulated weatherData
  const displayWeatherData = (isSimulatingMode && simState !== "idle" && weatherData)
    ? {
        ...weatherData,
        temperature: displayTemperature,
        wind_speed: displayWindSpeed,
      }
    : weatherData;

  // Derived simulated predictionData
  const displayPredictionData = (isSimulatingMode && simState !== "idle" && predictionData)
    ? {
        ...predictionData,
        probability: selectedHazard === "heatwave" ? 0 : (simulationStep * 20),
        impact: (simulationStep >= 4 ? "Critical" : simulationStep >= 2 ? "High" : "Medium"),
      }
    : predictionData;

  const toggleLayer = (layer: string) => {
    setActiveLayers(prev => 
      prev.includes(layer) ? prev.filter(l => l !== layer) : [...prev, layer]
    );
  };

  // 1. Wizard Simulation Controls Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const stepLabels = getDynamicStepLabels(selectedHazard);
    if (simState === "running" && isSimulatingMode) {
      if (simStep < stepLabels.length - 1) {
        timer = setTimeout(() => {
          const nextStep = simStep + 1;
          setSimStep(nextStep);
          setSimulationStep(nextStep);
          
          // Toast step updates
          if (nextStep === 1) {
            pushToast(`Simulation step 1: ${stepLabels[1]} initiated.`, "info");
          } else if (nextStep === 2) {
            pushToast(`Simulation step 2: ${stepLabels[2]} parameters active.`, "warning");
          } else if (nextStep === 3) {
            pushToast(`Simulation step 3: ${stepLabels[3]} constraints recorded.`, "warning");
          } else if (nextStep === 4) {
            pushToast(`Simulation step 4: ${stepLabels[4]} countermeasures deployed.`, "error");
          } else if (nextStep === 5) {
            pushToast(`Simulation step 5: ${stepLabels[5]} peak spread completed.`, "error");
          }
        }, 2200);
      } else {
        setSimState("completed");
        setIsSimulating(false);
        pushToast("Simulation complete. Incident summary and response logs finalized.", "success");
      }
    }
    return () => clearTimeout(timer);
  }, [simState, simStep, isSimulatingMode]);

  const handleStartSimulation = () => {
    setSimStep(0);
    setSimulationStep(0);
    setSimState("running");
    setIsSimulating(true);
    pushToast(`Initializing ${selectedHazard.replace("_", " ").toUpperCase()} simulation...`, "info");
  };

  const handleResetSimulation = () => {
    setSimStep(0);
    setSimState("idle");
    setIsSimulating(false);
    resetSimulation();
    pushToast("Simulation returned to setup idle state.", "info");
  };

  // 2. Dynamic step labels resolver based on hazard type
  const getDynamicStepLabels = (hazard: HazardType) => {
    const labels: Record<HazardType, string[]> = {
      river_flood: ["Start", "Rain Starting", "River Rising", "Roads Closed", "Hospital Delay", "Peak Spread"],
      urban_flood: ["Start", "Cloudburst", "Runoff Surge", "Underpass Block", "Grid Balance", "Peak Water"],
      cyclone:     ["Start", "Gale Winds", "Surge Inflow", "Grid Checks", "Evac Staged", "Peak Cyclone"],
      heatwave:    ["Start", "Heat Climbing", "Grid Stressed", "Cooling Staged", "Triage Prepared", "Peak Heat"],
      dam_failure: ["Start", "Breach Alarm", "Surge Wave", "Road Blocked", "Triage Evac", "Peak Flood"]
    };
    return labels[hazard] || labels.river_flood;
  };

  const stepLabels = getDynamicStepLabels(selectedHazard);
  const progressPct = (simulationStep / (stepLabels.length - 1)) * 100;

  // 3. Dynamic geolocated timeline alerts per hazard type for Simulation Mode
  const getDynamicAlerts = (hazard: HazardType, step: number, data: any) => {
    const river = data?.river || "Local Waterway";
    const locality = data?.nearest_locality || "Low-lying Ward";
    const hospital = data?.nearest_hospital || "Regional Medical Center";
    const shelter = data?.nearest_shelter || "Community Relief Shelter";
    const road = data?.nearest_road || "Main Bypass Highway";
    const city = data?.city || "District Area";

    const alerts: Record<HazardType, string[]> = {
      river_flood: [
        `Evaluating weather conditions for ${city}...`,
        `Precipitation triggers runoff: ${river} surge alert active.`,
        `Low-lying residential sectors near ${locality} flooding.`,
        `Evacuation routes routed. Open shelters at ${shelter}.`,
        `Emergency hospital logistics cleared at ${hospital}.`,
        `Critical waterlogging blocking transit path ${road}.`
      ],
      urban_flood: [
        `Evaluating cloudburst precipitation rates over ${city}...`,
        `Surcharged runoff exceeds urban catchments in ${locality}.`,
        `Power substations tripped. Power grids offline.`,
        `Waterlogging underpasses block main corridors near ${road}.`,
        `Triage center staged at ${hospital} for emergencies.`,
        `Critical infrastructure failures checked.`
      ],
      cyclone: [
        `Tracking pressure anomalies near ${city} coastline...`,
        `High gale gusts damage structures adjacent to ${road}.`,
        `Coastal storm surge inundates low-lying sector ${locality}.`,
        `Transferring critical patients to hospital bunkers at ${hospital}.`,
        `Evacuation shelters at ${shelter} open to full capacity.`,
        `Peak wind trajectory cleared.`
      ],
      heatwave: [
        `Analyzing temperature anomalies over ${city} basin...`,
        `Relative humidity drop triggers heat advisories.`,
        `Pre-positioning cooling centers at ${shelter}.`,
        `High transformer grid load recorded near Autonagar.`,
        `Admitting thermal dehydration cases at ${hospital}.`,
        `Peak heat wave warnings active.`
      ],
      dam_failure: [
        `Monitoring upstream reservoir spillway structures near ${river}...`,
        `Structural breach detected. Rapid waterwall release starting.`,
        `Low-lying sectors in ${locality} completely submerged.`,
        `Bridge crossings at ${road} destroyed and closed.`,
        `Urgent disaster medical triage active at ${hospital}.`,
        `Evacuee arrivals staging at ${shelter}.`
      ]
    };

    const list = alerts[hazard] || alerts.river_flood;
    return list.slice(0, step + 1);
  };

  // 4. Dynamic geolocated recommended actions list per hazard type
  const getDynamicRecommendations = (hazard: HazardType, step: number, data: any) => {
    const river = data?.river || "Local Waterway";
    const locality = data?.nearest_locality || "Low-lying Ward";
    const hospital = data?.nearest_hospital || "Regional Medical Center";
    const shelter = data?.nearest_shelter || "Community Relief Shelter";
    const road = data?.nearest_road || "Main Bypass Highway";
    const city = data?.city || "District Area";

    const pool: Record<HazardType, Array<{ title: string; detail: string; type: string; priority: string }>> = {
      river_flood: [
        { title: "Stage Dewatering Pumps", detail: `Mobilize high-volume pumps near ${river}`, type: "rescue", priority: "High" },
        { title: `Deploy Rescue Teams to ${locality}`, detail: "Dispatched zodiac evacuation boats", type: "rescue", priority: "Critical" },
        { title: `Alert ${hospital} Wards`, detail: "Establish trauma capacity corridors", type: "hospital", priority: "High" },
        { title: `Activate Shelter at ${shelter}`, detail: "Prepare rations and first-aid supplies", type: "shelter", priority: "Medium" },
        { title: `Close Crossing at ${road}`, detail: "Water overflow blocking safe passage", type: "evacuate", priority: "High" }
      ],
      urban_flood: [
        { title: "Clear Center Catchments", detail: `Verify storm drains are clear in ${city}`, type: "rescue", priority: "High" },
        { title: `Secure ${locality} Underpasses`, detail: "Establish water depth monitoring bars", type: "rescue", priority: "Medium" },
        { title: "Divert Grid Substations", detail: "Safely isolate low-lying electrical links", type: "evacuate", priority: "High" },
        { title: `Alert ${hospital} Facilities`, detail: "Verify storm-drain pumps are active in basements", type: "hospital", priority: "High" },
        { title: `Close Waterlogged ${road}`, detail: "Diverting light vehicle flow", type: "evacuate", priority: "High" }
      ],
      cyclone: [
        { title: `Issue High Wind Alert for ${city}`, detail: "Advise residents to stay indoors", type: "rescue", priority: "Critical" },
        { title: `Anchor Loose Structures`, detail: "Secure industrial assets and mobile cranes", type: "rescue", priority: "High" },
        { title: `Staging Fuel at ${hospital}`, detail: "Ensure generator tanks are topped up", type: "hospital", priority: "High" },
        { title: `Evacuate ${locality} Coastlines`, detail: `Transfer storm-surge exposed residents to ${shelter}`, type: "evacuate", priority: "Critical" },
        { title: `Block Storm Highway ${road}`, detail: "Wind speeds exceed safety thresholds", type: "evacuate", priority: "High" }
      ],
      heatwave: [
        { title: "Publish Thermal Index Limits", detail: "Distribute emergency cooling instructions", type: "rescue", priority: "Medium" },
        { title: "Pre-position Hydration Packs", detail: `Staging emergency hydration grids along ${road}`, type: "rescue", priority: "Medium" },
        { title: `Verify cooling loops at ${hospital}`, detail: "Secure HVAC chiller operations", type: "hospital", priority: "High" },
        { title: `Activate Cooling at ${shelter}`, detail: "Cooling facilities and water reserves active", type: "shelter", priority: "Medium" },
        { title: "Monitor Energy Power Grids", detail: "Verify high transformer loads in municipal zones", type: "evacuate", priority: "Low" }
      ],
      dam_failure: [
        { title: `Sound Dam Breach Sirens`, detail: `Broadcast urgent alarms along ${river}`, type: "rescue", priority: "Critical" },
        { title: "Evacuate Low-lying Sectors", detail: `Evacuation of flood path near ${locality}`, type: "rescue", priority: "Critical" },
        { title: `Secure Triage at ${hospital}`, detail: "Clear non-emergency patient wings", type: "hospital", priority: "Critical" },
        { title: `Prepare High-capacity ${shelter}`, detail: "Establish disaster triage camps", type: "shelter", priority: "High" },
        { title: `Close All Access to ${road}`, detail: "Evacuation route prioritizing command trucks", type: "evacuate", priority: "Critical" }
      ]
    };

    const stepsList = pool[hazard] || pool.river_flood;
    return stepsList.slice(0, step + 1);
  };

  // 5. Dynamic live timeline generator based on weather and active geocoded landmarks
  const getDynamicLiveTimeline = (data: any, pred: any, weather: any) => {
    const river = data?.river || "Local Waterway";
    const locality = data?.nearest_locality || "Low-lying Ward";
    const hospital = data?.nearest_hospital || "Regional Medical Center";
    const shelter = data?.nearest_shelter || "Community Relief Shelter";
    const road = data?.nearest_road || "Main Bypass Highway";
    const city = data?.city || "District Area";
    const temp = weather?.temperature ? `${weather.temperature.toFixed(1)}°C` : "--°C";
    const riverLvl = data?.river_level || "0.00m (Stable)";

    const isNormalSituation = !pred || pred.probability <= 30;

    if (isNormalSituation) {
      return [
        { time: "T-00m", title: "Weather Checked", desc: `Skies are normal, temperature is ${temp}.` },
        { time: "T-15m", title: "River Stable", desc: `${river} hydrology remains stable at ${riverLvl}.` },
        { time: "T-30m", title: "Sensors Healthy", desc: "District IoT telemetry nodes transmitting normal packets." },
        { time: "T-45m", title: "Monitoring Active", desc: "Command center under standby surveillance." },
        { time: "T-01h", title: "Last Assessment Complete", desc: "AI models verify zero warning triggers." }
      ];
    }

    return [
      { time: "T-00m", title: "Weather Alert", desc: `Precipitation detected over ${city}. Temp is ${temp}.` },
      { time: "T-15m", title: "Waterway Overflow", desc: `${river} water levels surging at ${riverLvl}.` },
      { time: "T-30m", title: "Inundation Threat", desc: `Flooding reported in low-lying sector ${locality}.` },
      { time: "T-45m", title: "Emergency Dispatch", desc: `Evacuees routing to shelter at ${shelter}.` },
      { time: "T-01h", title: "Road Closure", desc: `${road} closed due to active waterlogging.` }
    ];
  };

  // Live Mode filtered actions (standby only if Normal)
  const filteredActions = actionsData ? actionsData.filter(action => {
    if (isNormal) {
      return action.type !== "rescue" && action.priority !== "Critical" && action.priority !== "High";
    }
    return true;
  }) : [];

  const recommendations = isSimulatingMode
    ? (simState === "idle" ? [] : getDynamicRecommendations(selectedHazard, simulationStep, scenarioData))
    : filteredActions;

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-[#030712] p-5 space-y-4 font-sans animate-fade-in text-white">

      {/* ==============================================================
          1. TOP BAR: Title, Hazard, Badges & Layer Controls
          ============================================================== */}
      <header className="flex-shrink-0 bg-gray-900/75 border border-white/[0.08] rounded-2xl p-4 shadow-xl backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
        
        {/* Left Section: Hazard Info */}
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <Compass className="h-5 w-5 text-sky-400" />
              Live Map Command Center
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Waves className="h-3.5 w-3.5 text-sky-400" />
                Current Hazard: <span className="font-extrabold text-white">{displayHazardName}</span>
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
              <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold flex items-center gap-1 ${
                displayStatusColor === "emerald" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                displayStatusColor === "amber" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                "bg-red-500/15 border-red-500/30 text-red-400"
              }`}>
                <AlertTriangle className="h-3 w-3" />
                {displayRiskLevel.toUpperCase()}
              </span>
              
              <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
              
              {/* Mode Toggle Switch (Live / Simulation) */}
              <div className="flex items-center bg-slate-950/80 border border-white/10 rounded-full p-0.5 font-sans">
                <button
                  onClick={() => {
                    setOperatingMode("live");
                    handleResetSimulation();
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-extrabold transition-all duration-300 ${
                    !isSimulatingMode
                      ? "bg-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Live Mode
                </button>
                <button
                  onClick={() => {
                    setOperatingMode("simulation");
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-extrabold transition-all duration-300 ${
                    isSimulatingMode
                      ? "bg-sky-500 text-white shadow-[0_0_10px_rgba(56,189,248,0.3)]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Simulation Mode
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Center-Right Section: Layer Controls */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> Map Layers
          </span>
          
          <button 
            onClick={() => toggleLayer("flood")}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all border ${
              activeLayers.includes("flood")
                ? "bg-sky-500/15 border-sky-400/50 text-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.2)]" 
                : "border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            Flood Zones
          </button>
          <button 
            onClick={() => toggleLayer("roads")}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all border ${
              activeLayers.includes("roads")
                ? "bg-red-500/15 border-red-400/50 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]" 
                : "border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            Closed Roads
          </button>
        </div>

      </header>

      {/* ==============================================================
          2. MAIN CONTENT AREA: Map & Floating Panel
          ============================================================== */}
      <main className="flex-grow flex gap-4 overflow-hidden h-[calc(100vh-160px)]">
        
        {/* LEFT COLUMN: Map Viewport */}
        <div className="flex-1 flex flex-col justify-between relative rounded-3xl overflow-hidden border border-white/[0.08] shadow-2xl">
          
          {/* Map canvas */}
          <div className="absolute inset-0 w-full h-full z-0">
            <MapContainer
              height="h-full"
              weatherData={displayWeatherData}
              predictionData={displayPredictionData}
              assets={scenarioData?.assets}
              roads={scenarioData?.roads}
              isEmergencyActive={isEmergencyActive}
            />
          </div>

          <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-t from-[#030712]/50 via-transparent to-transparent" />

          {/* Floating Timeline Scrubber Overlay on Map Bottom */}
          <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-auto">
            {isSimulatingMode ? (
              simState === "idle" ? (
                // 1. Idle Setup Wizard Panel
                <div className="rounded-2xl border border-white/[0.08] bg-gray-900/95 backdrop-blur-[24px] px-5 py-3 shadow-2xl shadow-black/80 flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Cpu className="h-4 w-4 text-sky-400" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-white">Initialize Simulation Setup</span>
                  </div>
                  
                  {/* Select Hazard Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Hazard:</span>
                    {[
                      { id: "river_flood", label: "River Flood" },
                      { id: "urban_flood", label: "Urban Flood" },
                      { id: "cyclone",     label: "Cyclone" },
                      { id: "heatwave",    label: "Heatwave" },
                      { id: "dam_failure", label: "Dam Failure" }
                    ].map((h) => (
                      <button
                        key={h.id}
                        onClick={() => setSelectedHazard(h.id as any)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border transition-all ${
                          selectedHazard === h.id
                            ? "bg-sky-500/15 border-sky-400 text-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.15)]"
                            : "border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>

                  {/* Start Simulation Trigger */}
                  <button
                    onClick={handleStartSimulation}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-600 text-white shadow-[0_0_12px_rgba(56,189,248,0.3)] transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5 fill-current" /> Start Simulation
                  </button>
                </div>
              ) : (
                // 2. Active Simulation Progress Bar Scrubber
                <div className="rounded-2xl border border-white/[0.08] bg-gray-900/90 backdrop-blur-[24px] px-5 py-3 space-y-1.5 shadow-2xl shadow-black/80 animate-fade-in flex flex-col justify-start">
                  <div className="flex justify-between items-center text-[10px] font-mono text-sky-400 uppercase font-extrabold pb-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping" />
                      Simulation: {selectedHazard.replace("_", " ").toUpperCase()} ({simState.toUpperCase()})
                    </span>
                    <button onClick={handleResetSimulation} className="text-slate-400 hover:text-red-400 transition-colors uppercase text-[9px]">
                      [ Reset ]
                    </button>
                  </div>
                  
                  {/* Progress bar + step markers */}
                  <div className="relative">
                    <div className="h-1 w-full rounded-full bg-slate-950/80 overflow-hidden border border-white/[0.05]">
                      <div
                        className="h-full rounded-full bg-sky-400 transition-all duration-700 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-between pointer-events-none -top-1">
                      {stepLabels.map((_, idx) => {
                        const active = idx <= simulationStep;
                        return (
                          <div
                            key={idx}
                            className={`h-2.5 w-2.5 rounded-full border transition-all duration-500 ${
                              active
                                ? "bg-sky-400 border-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                                : "bg-slate-950 border-slate-800"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Step labels row */}
                  <div className="flex justify-between">
                    {stepLabels.map((label, idx) => (
                      <span
                        key={idx}
                        className={`text-[9px] font-extrabold transition-colors duration-300 text-center leading-tight max-w-[80px] ${
                          idx === simulationStep
                            ? "text-sky-400"
                            : idx < simulationStep
                            ? "text-slate-200"
                            : "text-slate-500 opacity-50"
                        }`}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )
            ) : (
              // 3. Live Monitoring Mode Bar (Baseline diagnostics)
              <div className="rounded-2xl border border-white/[0.08] bg-gray-900/90 backdrop-blur-[24px] px-5 py-3 shadow-2xl shadow-black/80 flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-white">Live Monitoring Mode</span>
                </div>
                
                {/* Diagnostics Event Timeline */}
                <div className="flex items-center gap-6 text-[10px] font-extrabold text-slate-400 overflow-x-auto w-full md:w-auto py-1">
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-emerald-400 font-bold">✓</span> Last Updated: Just Now
                  </div>
                  <span className="h-3 w-px bg-white/10" />
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-emerald-400 font-bold">✓</span> Weather Checked: Healthy
                  </div>
                  <span className="h-3 w-px bg-white/10" />
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-emerald-400 font-bold">✓</span> Waterway Status: Stable
                  </div>
                  <span className="h-3 w-px bg-white/10" />
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-emerald-400 font-bold">✓</span> Sensors Healthy: Online
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Independently Scrollable Command Panel */}
        <div className="w-[380px] flex-shrink-0 bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] rounded-3xl p-5 shadow-2xl flex flex-col space-y-5 overflow-y-auto max-h-full scrollbar-thin scrollbar-thumb-white/10">
          
          {/* Telemetry Snapshot */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                <Activity className="h-3.5 w-3.5 text-sky-400" /> Live Telemetry
              </span>
              <span className="text-[9px] font-mono text-slate-400">
                {isTelemetryLoading && <Loader2 className="h-3 w-3 text-sky-400 animate-spin inline mr-1" />}
                {lastUpdated ? `Updated: ${lastUpdated}` : ""}
              </span>
            </div>

            {/* Live Connection Badge */}
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-950/45 border border-white/[0.04] text-[10px] font-extrabold">
              <span className={`h-1.5 w-1.5 rounded-full ${isTelemetryOffline ? "bg-red-500 animate-pulse" : "bg-emerald-400 animate-pulse"}`} />
              <span className="text-slate-300">Status:</span>
              <span className={isTelemetryOffline ? "text-red-400" : "text-emerald-400"}>
                {isTelemetryOffline ? "Offline / Limited Fallback" : "Live Connected"}
              </span>
            </div>

            {isTelemetryLoading && !weatherData ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 text-sky-400 animate-spin" />
              </div>
            ) : weatherData && scenarioData ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[9px] font-bold text-slate-500 block">Temperature</span>
                  <span className="text-sm font-extrabold text-white mt-0.5 block font-mono">
                    {isSimulatingMode 
                      ? `${displayTemperature.toFixed(1)}°C` 
                      : (isTelemetryOffline ? "Live data unavailable" : `${weatherData.temperature.toFixed(1)}°C`)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[9px] font-bold text-slate-500 block">
                    {isSimulatingMode ? "River level" : "River discharge"}
                  </span>
                  <span className="text-sm font-extrabold text-amber-400 mt-0.5 block font-mono">
                    {isSimulatingMode 
                      ? displayRiverLevel 
                      : (scenarioData?.river_discharge || "Live data unavailable")}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[9px] font-bold text-slate-500 block">People At Risk</span>
                  <span className="text-sm font-extrabold text-sky-400 mt-0.5 block font-mono">
                    {isSimulatingMode ? atRiskCount.toLocaleString() : "Live impact data unavailable"}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[9px] font-bold text-slate-500 block">Wind Speed</span>
                  <span className="text-sm font-extrabold text-white mt-0.5 block font-mono">
                    {isSimulatingMode 
                      ? `${displayWindSpeed.toFixed(1)} m/s` 
                      : (isTelemetryOffline ? "Live data unavailable" : `${weatherData.wind_speed.toFixed(1)} m/s`)}
                  </span>
                </div>
              </div>
            ) : telemetryError ? (
              <p className="text-[10px] text-amber-500 italic font-semibold">Telemetry Service offline</p>
            ) : null}
          </div>

          {/* AI Recommended Actions */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-sky-400" /> AI Recommendations
            </span>
            <div className="space-y-2">
              {isTelemetryLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-5 w-5 text-sky-400 animate-spin" />
                </div>
              ) : recommendations.length > 0 ? (
                recommendations.map((action, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05] space-y-1.5 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-extrabold text-white bg-sky-500/10 px-2 py-0.5 rounded border border-sky-400/20 uppercase tracking-wide">
                        {action.type}
                      </span>
                      <span className={`text-[9px] font-mono font-bold ${
                        action.priority === "Critical" ? "text-red-400" :
                        action.priority === "High" ? "text-orange-400" : "text-emerald-400"
                      }`}>
                        {action.priority}
                      </span>
                    </div>
                    <h4 className="text-xs font-extrabold text-white leading-snug">{action.title}</h4>
                    <p className="text-[10px] text-slate-300 leading-relaxed font-medium">{action.detail}</p>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center rounded-2xl bg-slate-950/30 border border-white/[0.05]">
                  <p className="text-xs font-medium text-slate-400">
                    {isSimulatingMode && simState === "idle"
                      ? "Select hazard and click start to run simulation recommendations"
                      : "No active AI recommendations"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Incident Timeline (Simulation logs vs Dynamic Live Timeline) */}
          {isSimulatingMode ? (
            simState !== "idle" && (
              <div className="space-y-2.5 animate-fade-in">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-sky-400" /> Simulation Logs
                </span>
                <div className="space-y-2.5 border-l border-white/10 pl-3 ml-1.5 py-1">
                  {getDynamicAlerts(selectedHazard, simulationStep, scenarioData).map((alert, idx) => (
                    <div key={idx} className="relative space-y-0.5 animate-fade-in">
                      <span className="absolute -left-[18.5px] top-1.5 h-2 w-2 rounded-full bg-sky-400 border border-[#030712] shadow-[0_0_5px_rgba(56,189,248,0.8)]" />
                      <span className="text-[9px] font-bold text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded">
                        T+0{idx * 15}m
                      </span>
                      <p className="text-xs font-bold text-slate-200 leading-snug">{alert}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : (
            // Live Timeline generated dynamically from the current geolocated scenario
            <div className="space-y-2.5 animate-fade-in">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-sky-400" /> Live Timeline
              </span>
              <div className="space-y-2.5 border-l border-white/10 pl-3 ml-1.5 py-1">
                {getDynamicLiveTimeline(scenarioData, predictionData, weatherData).map((item, idx) => (
                  <div key={idx} className="relative space-y-0.5 animate-fade-in">
                    <span className="absolute -left-[18.5px] top-1.5 h-2 w-2 rounded-full bg-sky-400 border border-[#030712] shadow-[0_0_5px_rgba(56,189,248,0.8)]" />
                    <span className="text-[9px] font-bold text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded font-mono">
                      {item.time}
                    </span>
                    <h4 className="text-xs font-bold text-slate-200 leading-snug">{item.title}</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-medium">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resource Deployment Status */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-sky-400" /> Resource Evacuation Status
            </span>
            <div className="space-y-1.5 text-[11px] font-semibold text-slate-300">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                <span>Evacuation Shelters</span>
                <span className={`text-[10px] font-bold ${isEmergencyActive && simulationStep >= 3 ? "text-emerald-400" : "text-slate-400"}`}>
                  {isEmergencyActive && simulationStep >= 3 ? "Active & Filling" : "Pre-Positioned"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                <span>Rescue Crews</span>
                <span className={`text-[10px] font-bold ${isEmergencyActive && simulationStep >= 1 ? "text-emerald-400" : "text-slate-400"}`}>
                  {isEmergencyActive && simulationStep >= 1 ? "Deployed to Wards" : "Standby"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/70 border border-white/[0.05]">
                <span>Primary Transit Lanes</span>
                <span className={`text-[10px] font-bold ${isEmergencyActive && simulationStep >= 3 ? "text-red-400" : "text-emerald-400"}`}>
                  {isEmergencyActive && simulationStep >= 3 ? "Rerouted / Diverted" : "Operational"}
                </span>
              </div>
            </div>
          </div>

        </div>

      </main>

      {/* ==============================================================
          3. BOTTOM BAR: Collapsible Simulation Details
          ============================================================== */}
      <footer className="flex-shrink-0 bg-gray-900/75 border border-white/[0.08] rounded-2xl shadow-xl overflow-hidden backdrop-blur-xl">
        <button 
          onClick={() => setShowDetails(!showDetails)}
          className="w-full px-5 py-3 flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-sky-400" />
            Simulation Technical Parameters &amp; Spread Details
          </span>
          {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showDetails && (
          <div className="px-6 pb-4 pt-1 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs border-t border-white/[0.05] animate-fade-in bg-slate-950/20">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Model Checkpoints</span>
              <span className="text-slate-200 mt-1 block font-medium">
                {scenarioData?.city || "Vijayawada"} {scenarioData?.river || "Krishna River"} Hydrology v4.2
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Cascade Spread Level</span>
              <span className="text-slate-200 mt-1 block font-mono font-bold text-sky-400">
                Depth {summary.maxDepth} ({summary.totalNodes} Nodes affected)
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Total System Impact</span>
              <span className="text-slate-200 mt-1 block font-mono font-bold text-red-400">
                {(summary.impactScore * 100).toFixed(0)}% severity
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Layer Overlays</span>
              <span className="text-slate-200 mt-1 block font-medium">
                Active Layers: {activeLayers.join(", ") || "None"}
              </span>
            </div>
          </div>
        )}
      </footer>

    </div>
  );
}
