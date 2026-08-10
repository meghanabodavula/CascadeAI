"use client";

import { useState, useEffect } from "react";
import {
  Download, Clock, Sparkles, AlertTriangle, Shield, CheckCircle2,
  Activity, Users, DollarSign, Calendar, TrendingUp, Ambulance, Building2, Home,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui";
import { useCascadeStore, SIMULATION_SUMMARY_FRAMES } from "@/store/cascade.store";
import { API_BASE } from "@/lib/api";

// ==============================================================
// Reports Page — Dynamic Location Intelligence Executive Report
// Resolves nearby emergency resources and rivers dynamically
// ==============================================================

export default function ReportsPage() {
  const {
    simulationStep,
    pushToast,
    mapCenter,
    scenarioData,
    weatherData,
    predictionData,
    operatingMode,
    selectedHazard
  } = useCascadeStore();

  const [isExporting, setIsExporting] = useState(false);
  const [animatedRisk, setAnimatedRisk] = useState(0);

  const isSimulatingMode = operatingMode === "simulation";

  // Resolve dynamic landmarks
  const riverName = scenarioData?.river || "Krishna River";
  const localityName = scenarioData?.nearest_locality || "Krishnalanka";
  const hospitalName = scenarioData?.nearest_hospital || "GGH Trauma Care";
  const shelterName = scenarioData?.nearest_shelter || "Patamata High Shelter";
  const roadName = scenarioData?.nearest_road || "NH-16 Bund Crossing";
  const cityName = scenarioData?.city || "Vijayawada";

  const simulatedHazardNames: Record<string, string> = {
    river_flood: "Simulated River Flood",
    urban_flood: "Simulated Urban Flood",
    cyclone: "Simulated Cyclone Impact",
    heatwave: "Simulated Extreme Heatwave",
    dam_failure: "Simulated Dam Breach Failure"
  };

  const hazardName = isSimulatingMode 
    ? (simulatedHazardNames[selectedHazard] || "Simulated River Flood")
    : (scenarioData?.hazard || "River Overflow");

  const isHeat = isSimulatingMode 
    ? (selectedHazard === "heatwave")
    : (scenarioData?.hazard === "Extreme Heatwave");

  // If scenarioData indicates stable weather/monitoring or low risk
  const isNormal = !scenarioData || scenarioData.hazard === "Monitoring State" || scenarioData.risk_level === "Normal" || (predictionData && predictionData.probability <= 30);
  const isNormalMode = !isSimulatingMode && isNormal;

  const activeStep = isSimulatingMode ? simulationStep : 5;

  const handleExportPDF = async () => {
    setIsExporting(true);
    pushToast("Generating Official Disaster Executive Report PDF...", "info");
    try {
      const token = localStorage.getItem("cascade_token") || "Viewer";
      const headers = { "Authorization": `Bearer ${token}` };
      const queryStr = `lat=${mapCenter[0]}&lon=${mapCenter[1]}`;
      const response = await fetch(`${API_BASE}/api/v1/export/pdf?${queryStr}`, { headers });
      if (!response.ok) {
        throw new Error("Failed to export PDF: " + response.statusText);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `CascadeAI_Report_${cityName.replace(" ", "_")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      pushToast("Report downloaded successfully.", "success");
    } catch (err: any) {
      pushToast(err.message, "error");
    } finally {
      setIsExporting(false);
    }
  };

  const liveSummary = SIMULATION_SUMMARY_FRAMES[Math.min(simulationStep, SIMULATION_SUMMARY_FRAMES.length - 1)];
  
  // Set risk metrics based on scenario state
  const riskScore = isSimulatingMode 
    ? (isNormalMode ? 12 : Math.round(liveSummary.impactScore * 100))
    : 0;
  const confidence = isSimulatingMode 
    ? (isNormalMode ? 98 : liveSummary.confidence)
    : 0;

  // Animate risk score transition
  useEffect(() => {
    if (!isSimulatingMode || (activeStep === 0 && isSimulatingMode)) {
      setAnimatedRisk(0);
      return;
    }
    const target = riskScore;
    let start = 0;
    const duration = 600;
    const stepTime = 15;
    const increment = target / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setAnimatedRisk(target);
        clearInterval(timer);
      } else {
        setAnimatedRisk(Math.round(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [riskScore, activeStep, isSimulatingMode]);

  const rawPop = scenarioData?.population_at_risk || 45000;
  const populationAffected = isSimulatingMode 
    ? (isNormalMode ? "0" :
      (activeStep === 0 && isSimulatingMode) ? "0" :
      (Math.round(rawPop * (activeStep === 1 ? 0.12 : activeStep <= 2 ? 0.36 : 1.0))).toLocaleString())
    : "Live impact data unavailable";

  const economicImpact = isSimulatingMode 
    ? (isNormalMode ? "No estimated loss" :
      (activeStep === 0 && isSimulatingMode) ? "$0" :
      isHeat ? "$0.1 Million" :
      activeStep === 1 ? "$0.8 Million" :
      activeStep === 2 ? "$2.1 Million" :
      activeStep === 3 ? "$3.8 Million" :
      activeStep === 4 ? "$5.2 Million" : "$6.5 Million")
    : "Live data unavailable";

  const recoveryEst = isSimulatingMode 
    ? (isNormalMode ? "Not applicable" :
      (activeStep === 0 && isSimulatingMode) ? "0 Days" :
      isHeat ? "1 Day" :
      activeStep === 1 ? "2 Days" :
      activeStep === 2 ? "4 Days" :
      activeStep === 3 ? "7 Days" :
      activeStep === 4 ? "9 Days" : "10 Days")
    : "Live data unavailable";

  const isTelemetryOffline = !weatherData || weatherData.description.includes("Live data temporarily unavailable");

  // Vertical timeline progression events
  const timelineItems = isNormalMode ? [
    { step: 0, time: "09:00", title: "Weather Telemetry Updated", desc: `Station reporting stable temperature at ${isTelemetryOffline ? "Live data unavailable" : (weatherData?.temperature?.toFixed(1) + "°C")}.`, dot: "bg-emerald-400 border-emerald-400" },
    {step: 0, time: "09:20", title: "River Discharge Status", desc: `${riverName} discharge is currently ${scenarioData?.river_discharge || "unmonitored (Live data unavailable)"}.`, dot: "bg-emerald-400 border-emerald-400" },
    { step: 0, time: "09:40", title: "Risk Assessment Completed", desc: "AI models verify zero warning thresholds exceeded.", dot: "bg-emerald-400 border-emerald-400" },
    { step: 0, time: "10:00", title: "Monitoring Active", desc: "Command center under standby surveillance. Resource vectors clear.", dot: "bg-emerald-400 border-emerald-400" },
  ] : isHeat ? [
    { step: 1, time: "09:10", title: "Thermal Inflow Recorded", desc: "Sensors register temperatures climbing past 36°C.", dot: "bg-amber-400 border-amber-400" },
    { step: 2, time: "09:20", title: "Drainage Flows Stable", desc: `${riverName} flow indicators remain stable.`, dot: "bg-sky-400 border-sky-400" },
    { step: 3, time: "09:35", title: "Heat Advisory Transmitted", desc: `Municipal notifications dispatched to citizens.`, dot: "bg-amber-500 border-amber-500" },
    { step: 4, time: "09:50", title: "Cooling Centers Activated", desc: `Public cooling stations initialized at ${shelterName}.`, dot: "bg-emerald-400 border-emerald-400" },
    { step: 5, time: "10:05", title: "Medical Standby", desc: `${hospitalName} prepared for thermal stress cases.`, dot: "bg-red-500 border-red-500" },
    { step: 5, time: "10:15", title: "✓ Report Finalized", desc: "Heat scenario simulation logged.", dot: "bg-emerald-400 border-emerald-400" },
  ] : [
    { step: 1, time: "09:10", title: "Heavy Rain Detected", desc: "Sustained rainfall detected in catchment sensors.", dot: "bg-sky-400 border-sky-400" },
    { step: 2, time: "09:20", title: "Waterway Level Increased", desc: `${riverName} level rises, exceeding local warning stages ${isSimulatingMode ? "at +5.40m" : ""}.`, dot: "bg-amber-400 border-amber-400" },
    { step: 3, time: "09:35", title: "Disaster Warning Issued", desc: `Automated alerts dispatched to low-lying residential sectors adjacent to ${riverName}.`, dot: "bg-orange-500 border-orange-500" },
    { step: 4, time: "09:50", title: "Rescue Teams Deployed", desc: `Active ${localityName} rescue boats and emergency personnel launched.`, dot: "bg-emerald-400 border-emerald-400" },
    { step: 5, time: "10:05", title: "Medical Centers Alerted", desc: `${hospitalName} emergency corridors cleared and auxiliary power enabled.`, dot: "bg-red-500 border-red-500" },
    { step: 5, time: "10:15", title: "✓ Report Generated", desc: "Simulation finalized. Official incident executive summary compiled.", dot: "bg-emerald-400 border-emerald-400" },
  ];

  // Actions completed during the simulation/live reporting
  const completedActions = isNormalMode ? [
    { step: 0, action: "Monitor Weather Telemetry Sensors", priority: "Low", time: "T+00m", icon: Shield },
    { step: 0, action: "Verify Sensor Network Connectivity", priority: "Low", time: "T+15m", icon: CheckCircle2 },
    { step: 0, action: "Conduct Baseline Watershed Logs", priority: "Low", time: "T+30m", icon: Activity },
    { step: 0, action: "Verify Emergency Response Contact list", priority: "Low", time: "T+45m", icon: Shield }
  ] : isHeat ? [
    { step: 1, action: "Monitor Weather Telemetry Sensors", priority: "High", time: "T+00m", icon: Shield },
    { step: 2, action: "Issue Public Hydration Advisory", priority: "Medium", time: "T+15m", icon: Ambulance },
    { step: 3, action: `Alert ${hospitalName} Support Staff`, priority: "High", time: "T+30m", icon: Building2 },
    { step: 4, action: `Stage Cooling Relief at ${shelterName}`, priority: "Medium", time: "T+45m", icon: Home },
    { step: 5, action: "Monitor Energy Substation Loads", priority: "High", time: "T+01h 00m", icon: Shield },
  ] : [
    { step: 1, action: "Pre-position Emergency Response Teams", priority: "High", time: "T+00m", icon: Shield },
    { step: 2, action: `Deploy Rescue Teams to ${localityName}`, priority: "Critical", time: "T+15m", icon: Ambulance },
    { step: 3, action: `Alert ${hospitalName} & Evacuate Wards`, priority: "High", time: "T+30m", icon: Building2 },
    { step: 4, action: `Open Emergency Shelters at ${shelterName}`, priority: "Medium", time: "T+45m", icon: Home },
    { step: 5, action: `Close High-Risk Crossing at ${roadName}`, priority: "High", time: "T+01h 00m", icon: Shield },
  ];

  // Deployed Resource counts
  const resources = isNormalMode ? [
    { name: "Police Units", count: "Standby" },
    { name: "Medical Teams", count: "Standby" },
    { name: "Rescue Boats", count: "0 Deployed" },
    { name: "Shelters Open", count: "0 Active" },
    { name: "Personnel Active", count: "Standby" },
  ] : isHeat ? [
    { name: "Police Units", count: "Standby" },
    { name: "Medical Teams", count: activeStep === 0 ? "Standby" : "Support Alerted" },
    { name: "Rescue Boats", count: "0 Deployed" },
    { name: "Cooling Shelters", count: activeStep >= 4 ? "1 Active" : "Standby" },
    { name: "Personnel Active", count: activeStep === 0 ? "Standby" : "12 Responders" },
  ] : [
    { name: "Police Units", count: activeStep === 0 ? "Standby" : `${4 + activeStep * 2} Units Active` },
    { name: "Medical Teams", count: activeStep === 0 ? "Standby" : `${2 + activeStep} Teams Alerted` },
    { name: "Rescue Boats", count: activeStep === 0 ? "Standby" : `${5 + activeStep * 3} Boats Deployed` },
    { name: "Shelters Open", count: activeStep === 0 ? "Standby" : `${Math.min(1 + Math.floor(activeStep / 2), 3)} Shelters Active` },
    { name: "Personnel Deployed", count: activeStep === 0 ? "Standby" : `${40 + activeStep * 25} Responders` },
  ];

  // Impact Assessment Details
  const impactMetrics = isNormalMode ? [
    { label: "Infrastructure Strain", value: "None" },
    { label: "Population Impact", value: "0 Citizens at Risk" },
    { label: "Critical Facilities", value: "Operational" },
    { label: "Road Closures", value: "All Roads Open" },
    { label: "Power Outages", value: "0 Outages" },
    { label: "Projected Loss", value: "No estimated loss" },
  ] : isHeat ? [
    { label: "Infrastructure Strain", value: activeStep === 0 ? "--" : "Autonagar Power Load Stressed" },
    { label: "Population Impact", value: activeStep === 0 ? "--" : "0 Citizens at Flood Risk" },
    { label: "Critical Facilities", value: activeStep === 0 ? "--" : `${hospitalName} on Standby` },
    { label: "Road Closures", value: activeStep === 0 ? "--" : "All Roads Open" },
    { label: "Power Outages", value: activeStep === 0 ? "--" : "0 Outages Reported" },
    { label: "Projected Loss", value: activeStep === 0 ? "--" : economicImpact },
  ] : [
    { label: "Infrastructure Strained", value: activeStep === 0 ? "--" : "Local Utilities Offline" },
    { label: "Population Impact", value: activeStep === 0 ? "--" : `${populationAffected} Citizens at Risk` },
    { label: "Critical Facilities", value: activeStep === 0 ? "--" : `${hospitalName} on Backup` },
    { label: "Road Closures", value: activeStep === 0 ? "--" : `${roadName} Blocked` },
    { label: "Power Outages", value: activeStep === 0 ? "--" : "Local Wards Offline" },
    { label: "Projected Loss", value: activeStep === 0 ? "--" : economicImpact },
  ];

  return (
    <div className="w-full py-8 px-6 space-y-6 bg-[#030712] font-sans flex flex-col justify-start animate-fade-in text-white print:bg-white print:text-black">

      {/* ==============================================================
          1. EXECUTIVE REPORT HEADER
          ============================================================= */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-5 print:hidden flex-shrink-0">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-[28px] font-extrabold text-white tracking-tight leading-none">
              Disaster Executive Report
            </h1>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${
              isSimulatingMode 
                ? "bg-sky-500/10 border-sky-500/25 text-sky-400" 
                : "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
            }`}>
              {isSimulatingMode ? "Simulation Report" : "Live Telemetry Report"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-400">
            <span className="font-semibold">Report ID:</span>
            <span className="font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
              {isSimulatingMode 
                ? `SIM-${hazardName.substring(0,3).toUpperCase()}-${activeStep}` 
                : `LIVE-${cityName.substring(0, 3).toUpperCase()}`
              }
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <span className="font-semibold">Location Focus:</span>
            <span className="text-white font-bold">{cityName} ({mapCenter[0].toFixed(4)}, {mapCenter[1].toFixed(4)})</span>
            <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Generated Time: Just now
            </span>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          loading={isExporting}
          className="gap-2 rounded-xl font-bold bg-gradient-to-r from-sky-500 to-blue-600 shadow-[0_0_15px_rgba(56,189,248,0.25)] flex-shrink-0"
          onClick={handleExportPDF}
        >
          <Download className="h-4 w-4" />
          Export PDF
        </Button>
      </header>

      {/* ==============================================================
          2. EXECUTIVE METRICS
          ============================================================== */}
      <section className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch w-full">
          
          {/* Affected Population */}
          <div className="p-4.5 rounded-2xl bg-gray-900/75 border border-white/[0.08] shadow-lg flex flex-col justify-between min-h-[96px] w-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Affected Population</span>
            {(activeStep === 0 && isSimulatingMode) ? (
              <span className="text-[12px] font-semibold text-slate-500 italic mt-auto block">-- Waiting for simulation</span>
            ) : (
              <span className="text-[22px] font-extrabold text-white mt-auto block flex items-center gap-1.5">
                <Users className="h-5 w-5 text-sky-400" /> {populationAffected}
              </span>
            )}
          </div>

          {/* Risk Score */}
          <div className="p-4.5 rounded-2xl bg-gray-900/75 border border-white/[0.08] shadow-lg flex flex-col justify-between min-h-[96px] w-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Risk Score</span>
            {(activeStep === 0 && isSimulatingMode) ? (
              <span className="text-[12px] font-semibold text-slate-500 italic mt-auto block">-- Waiting for simulation</span>
            ) : (
              <span className={`text-[22px] font-extrabold mt-auto block flex items-center gap-1.5 font-mono ${
                isSimulatingMode ? (riskScore > 50 ? "text-red-500" : riskScore > 30 ? "text-amber-500" : "text-emerald-400") : "text-slate-400"
              }`}>
                <AlertTriangle className="h-5 w-5 animate-pulse" /> {isSimulatingMode ? `${animatedRisk}/100` : "Live data unavailable"}
              </span>
            )}
          </div>

          {/* Economic Loss */}
          <div className="p-4.5 rounded-2xl bg-gray-900/75 border border-white/[0.08] shadow-lg flex flex-col justify-between min-h-[96px] w-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Economic Loss</span>
            {(activeStep === 0 && isSimulatingMode) ? (
              <span className="text-[12px] font-semibold text-slate-500 italic mt-auto block">-- Waiting for simulation</span>
            ) : (
              <span className="text-[22px] font-extrabold text-amber-500 mt-auto block flex items-center gap-1.5 font-mono">
                <DollarSign className="h-5 w-5" /> {economicImpact}
              </span>
            )}
          </div>

          {/* Recovery Time */}
          <div className="p-4.5 rounded-2xl bg-gray-900/75 border border-white/[0.08] shadow-lg flex flex-col justify-between min-h-[96px] w-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recovery Time</span>
            {(activeStep === 0 && isSimulatingMode) ? (
              <span className="text-[12px] font-semibold text-slate-500 italic mt-auto block">-- Waiting for simulation</span>
            ) : (
              <span className="text-[22px] font-extrabold text-emerald-400 mt-auto block flex items-center gap-1.5">
                <Calendar className="h-5 w-5" /> {recoveryEst}
              </span>
            )}
          </div>

          {/* AI Confidence */}
          <div className="p-4.5 rounded-2xl bg-gray-900/75 border border-white/[0.08] shadow-lg flex flex-col justify-between min-h-[96px] w-full col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI Confidence</span>
            {(activeStep === 0 && isSimulatingMode) ? (
              <span className="text-[12px] font-semibold text-slate-500 italic mt-auto block">-- Waiting for simulation</span>
            ) : (
              <span className="text-[22px] font-extrabold text-sky-400 mt-auto block flex items-center gap-1.5 font-mono">
                <TrendingUp className="h-5 w-5" /> {isSimulatingMode ? `${confidence}%` : "Live data unavailable"}
              </span>
            )}
          </div>

        </div>
      </section>

      {/* ==============================================================
          3. AI EXECUTIVE SUMMARY
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-sky-400/30 p-6 shadow-2xl space-y-3">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Sparkles className="h-4.5 w-4.5 text-sky-400 animate-pulse" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              AI Executive Summary
            </h2>
          </div>
          {isNormalMode ? (
            <p className="text-[15px] font-medium text-slate-200 leading-relaxed">
              Current conditions in {cityName} are stable. No active flood hazard has been detected. River discharge is currently {scenarioData?.river_discharge && scenarioData.river_discharge !== "Live data unavailable" ? scenarioData.river_discharge : "unmonitored (Live data unavailable)"}, and no immediate emergency intervention is required.
            </p>
          ) : (activeStep === 0 && isSimulatingMode) ? (
            <p className="text-[13px] font-semibold text-slate-400 italic py-2">
              Waiting for simulation execution to generate automated assessment report summary.
            </p>
          ) : (
            <p className="text-[15px] font-medium text-slate-200 leading-relaxed">
              Active meteorological hazards have caused rapid {hazardName.toLowerCase()} around {cityName}. AI models predict severe inundations near {localityName}. Immediate evacuation protocols and hospital preparation at {hospitalName} are recommended.
            </p>
          )}
        </div>
      </section>

      {/* ==============================================================
          4. CHRONOLOGICAL TIMELINE
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Clock className="h-4.5 w-4.5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              Chronological Timeline
            </h2>
          </div>

          <div className="h-[280px] overflow-y-auto pr-3 relative scrollbar-thin scrollbar-thumb-white/10">
            <div className="absolute left-[20px] top-2 bottom-6 w-0.5 bg-gradient-to-b from-sky-400 via-amber-400 to-emerald-400/30" />

            <div className="relative pl-10 space-y-5 py-2">
              {(activeStep === 0 && isSimulatingMode) ? (
                <p className="text-xs font-semibold text-slate-400 italic py-4 pl-2">
                  Event timeline will populate as the simulation progresses.
                </p>
              ) : (
                timelineItems.map((item, idx) => {
                  const isActive = isNormalMode || activeStep >= item.step;
                  return (
                    <div key={idx} className={`relative space-y-1 transition-all duration-300 ${isActive ? "opacity-100 animate-fade-in" : "opacity-35"}`}>
                      <span className={`absolute -left-[30px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-slate-900 ${
                        isActive ? `${item.dot} shadow-[0_0_8px_rgba(56,189,248,0.6)]` : "bg-slate-800 border-slate-700"
                      }`} />
                      
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] font-extrabold px-2 py-0.5 rounded ${
                          isActive ? "text-sky-400 bg-sky-500/10" : "text-slate-500 bg-slate-800"
                        }`}>
                          {item.time}
                        </span>
                        <span className="text-xs font-extrabold text-white">{item.title}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-500"
                        }`}>
                          {isActive ? "Active" : "Pending"}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-400 leading-relaxed max-w-3xl">{item.desc}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==============================================================
          5. AI ACTION IMPLEMENTATION
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Shield className="h-4.5 w-4.5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              AI Action Implementation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {completedActions.map((act, idx) => {
              const Icon = act.icon;
              const isActive = isNormalMode || activeStep >= act.step;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05] flex items-center justify-between gap-4 transition-all duration-300 ${
                    isActive ? "opacity-100" : "opacity-35"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                      isActive ? "bg-sky-500/15 border-sky-400/30 text-sky-400 shadow-glow-cyan" : "bg-slate-800/50 border-slate-700 text-slate-500"
                    }`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white truncate">{act.action}</p>
                      <p className="text-[10px] text-slate-400 font-bold mt-0.5 flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-slate-600"}`} /> 
                        Status: {isActive ? "Completed" : "Pending"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0 text-xs">
                    <div className="text-right">
                      <span className="text-[9px] font-bold text-slate-500 uppercase block">Priority</span>
                      <span className={`font-bold uppercase text-[10px] ${isActive ? "text-slate-200" : "text-slate-500"}`}>{act.priority}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-bold text-slate-500 uppercase block">Time</span>
                      <span className="font-mono font-bold text-sky-400">{isActive ? act.time : "--"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==============================================================
          6. RESOURCE DEPLOYMENT SUMMARY
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Activity className="h-4.5 w-4.5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              Resource Deployment Summary
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {resources.map((res, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/[0.05] space-y-1"
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{res.name}</span>
                <span className="text-xs font-extrabold text-white mt-1.5 block">{res.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==============================================================
          7. IMPACT ASSESSMENT
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <AlertCircle className="h-4.5 w-4.5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              Impact Assessment
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {impactMetrics.map((metric, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/[0.05] flex items-center justify-between"
              >
                <span className="text-xs font-bold text-slate-300">{metric.label}</span>
                <span className="text-xs font-extrabold text-white font-mono">{metric.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==============================================================
          8. RECOVERY RECOMMENDATIONS
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Sparkles className="h-4.5 w-4.5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              Recovery Recommendations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Short Term */}
            <div className="p-4.5 rounded-2xl bg-slate-950/70 border border-white/[0.05] space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400 block">Short-Term Action</span>
              <p className="text-xs font-semibold text-slate-200 leading-relaxed">
                {isNormalMode 
                  ? "Maintain baseline telemetry monitoring of all IoT sensors."
                  : "Deploy high-capacity dewatering pumps to flooded crossings and establish mobile clinics."
                }
              </p>
            </div>
            {/* Medium Term */}
            <div className="p-4.5 rounded-2xl bg-slate-950/70 border border-white/[0.05] space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block">Medium-Term Action</span>
              <p className="text-xs font-semibold text-slate-200 leading-relaxed">
                {isNormalMode
                  ? `Perform routine structural checks on ${riverName} bund containment structures.`
                  : `Reinforce ${riverName} bund containment barriers and reconstruct drainage outlets near ${roadName}.`
                }
              </p>
            </div>
            {/* Long Term */}
            <div className="p-4.5 rounded-2xl bg-slate-950/70 border border-white/[0.05] space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">Long-Term Action</span>
              <p className="text-xs font-semibold text-slate-200 leading-relaxed">
                {isNormalMode
                  ? `Verify energy substation grid limits before peak high-load seasons across ${cityName}.`
                  : `Implement automated IoT early warning early detection early sensor network across all urban basins of ${cityName}.`
                }
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==============================================================
          9. EXECUTIVE CONCLUSION (CLEAR CLOSURE EVENT)
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-3xl bg-gray-900/75 backdrop-blur-[24px] border border-sky-400/30 p-6 shadow-2xl space-y-3">
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
              Executive Conclusion
            </h2>
          </div>
          <div className="space-y-2 text-[15px] font-medium text-slate-200 leading-relaxed">
            {isNormalMode ? (
              <div className="space-y-2 border-l-2 border-emerald-400 pl-4 mt-2">
                <p className="font-bold text-white">✓ Live Assessment Completed</p>
                <p>Situation Normal. Telemetry feeds and district sensors reporting healthy. Continued surveillance recommended.</p>
              </div>
            ) : (activeStep === 0 && isSimulatingMode) ? (
              <p className="text-xs font-semibold text-slate-400 italic">
                Waiting for simulation to finalize risk outcomes.
              </p>
            ) : (
              <div className="space-y-2 border-l-2 border-emerald-400 pl-4 mt-2">
                <p className="font-bold text-white">✓ Simulation Completed &amp; Report Generated</p>
                <p>AI predicts severe {hazardName.toLowerCase()} in {cityName} with high confidence. All response vectors have been initialized and emergency actions are monitored. Immediate evacuation and continued monitoring are strongly recommended.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==============================================================
          10. FOOTER
          ============================================================== */}
      <footer className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-500 flex-shrink-0">
        <div>Generated by CascadeAI</div>
        <div>Simulation Engine Version: v4.8.1</div>
        <div>Generated Timestamp: {new Date().toISOString().split("T")[0]}</div>
        <div>Export Reference ID: CAS-{cityName.substring(0, 3).toUpperCase()}-88210-{activeStep}</div>
      </footer>

    </div>
  );
}
