"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  MapPin, Clock, Users, CloudRain, AlertTriangle, ArrowRight, Loader2, Cpu, Sparkles,
  Ambulance, Building2, Home, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui";
import dynamic from "next/dynamic";
import RunSimulationButton from "@/components/dashboard/RunSimulationButton";
import { useCascadeStore } from "@/store/cascade.store";

// Dynamically load leaflet map component to disable SSR issues
const MapContainer = dynamic(
  () => import("@/components/map/MapContainer").then((m) => m.MapContainer),
  { ssr: false, loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-slate-950/70 border border-white/[0.08] rounded-2xl">
      <Loader2 className="h-8 w-8 text-sky-400 animate-spin" />
    </div>
  )}
);

// CSS alert state styling tags
const colorMap: Record<string, { text: string; bg: string; border: string }> = {
  emerald: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  amber:   { text: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20" },
  red:     { text: "text-red-400",     bg: "bg-red-500/10",     border: "border-red-500/20" }
};

const iconMap: Record<string, any> = {
  rescue: Ambulance,
  hospital: Building2,
  shelter: Home,
  evacuate: ShieldAlert
};

const actionCardStyles: Record<string, { hover: string; iconBg: string }> = {
  rescue: { hover: "hover:border-sky-400/40", iconBg: "bg-sky-500/15 border-sky-400/30 text-sky-400" },
  hospital: { hover: "hover:border-amber-400/40", iconBg: "bg-amber-500/15 border-amber-400/30 text-amber-400" },
  shelter: { hover: "hover:border-emerald-400/40", iconBg: "bg-emerald-500/15 border-emerald-400/30 text-emerald-400" },
  evacuate: { hover: "hover:border-red-400/40", iconBg: "bg-red-500/15 border-red-500/30 text-red-400" }
};

export default function DashboardPage() {
  const {
    simulationStep,
    pushToast,
    weatherData,
    predictionData,
    scenarioData,
    actionsData,
    isTelemetryLoading,
    telemetryError,
    refreshTelemetry
  } = useCascadeStore();

  const [searchInput, setSearchInput] = useState("");
  const [activeCity, setActiveCity] = useState("Vijayawada");
  const [activeCoords, setActiveCoords] = useState<{ lat: number; lon: number } | null>(null);

  // Attempt browser Geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setActiveCoords({ lat, lon });
          pushToast("GPS location resolved successfully", "success");
        },
        (error) => {
          console.warn("GPS lookup denied or failed. Defaulting to city search: ", error.message);
          setActiveCity("Vijayawada");
          setActiveCoords(null);
        },
        { timeout: 8000 }
      );
    } else {
      setActiveCity("Vijayawada");
      setActiveCoords(null);
    }
  }, []);

  // Centralized single-source-of-truth telemetry refresh on changes
  useEffect(() => {
    refreshTelemetry(activeCoords ? undefined : activeCity, activeCoords);
  }, [activeCity, activeCoords, simulationStep]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setActiveCoords(null);
    setActiveCity(searchInput.trim());
    pushToast(`Searching location: ${searchInput.trim()}`, "info");
  };

  const handleGPSClick = () => {
    if (navigator.geolocation) {
      pushToast("Accessing device GPS...", "info");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setActiveCity("");
          setActiveCoords({ lat, lon });
          pushToast("GPS location resolved successfully", "success");
        },
        (error) => {
          pushToast("GPS lookup failed. Check location permissions.", "error");
        }
      );
    } else {
      pushToast("GPS location not supported by browser", "error");
    }
  };

  // Compute dynamic population and details
  const isNormal = !scenarioData || scenarioData.hazard === "Monitoring State" || scenarioData.risk_level === "Normal";

  const atRiskCount = isNormal ? 0 : (scenarioData
    ? Math.round(scenarioData.population_at_risk * (simulationStep === 0 ? 0.12 : simulationStep <= 2 ? 0.36 : 1.0))
    : 0);

  const currentColors = scenarioData ? (colorMap[scenarioData.status_color] || colorMap.red) : colorMap.red;
  const isLive = scenarioData?.live_status === "online";

  return (
    <div className="w-full min-h-screen py-8 px-6 space-y-8 bg-[#030712] font-sans flex flex-col justify-start overflow-y-auto animate-fade-in text-white font-medium">

      {/* ==============================================================
          0. CONTROLS BAR: GPS locating, Manual Search, Live Status Badge
          ============================================================== */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-gray-900/50 border border-white/[0.08] p-4 rounded-[24px]">
        
        {/* Search & GPS Form */}
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2.5 flex-grow max-w-xl">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search city manually (e.g. Hyderabad)..."
            className="h-10 px-4 rounded-xl bg-slate-950/70 border border-white/[0.08] text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/50 transition-all flex-grow min-w-[200px]"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="h-10 px-5 rounded-xl font-bold bg-sky-500 hover:bg-sky-600"
          >
            Search
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleGPSClick}
            className="h-10 px-4 rounded-xl font-bold border border-white/[0.08] text-slate-300 hover:bg-slate-800 flex items-center gap-1.5"
          >
            <MapPin className="h-4 w-4 text-sky-400" /> Locate Me
          </Button>
        </form>

        {/* Dynamic Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">
            Telemetry status:
          </span>
          {isLive ? (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-extrabold flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Connected
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-extrabold flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Live data temporarily offline
            </span>
          )}
        </div>
      </div>

      {/* ==============================================================
          1. CURRENT SITUATION (LEFT) & LIVE WEATHER (RIGHT)
          ============================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT 70% (8 COLS): CURRENT SITUATION */}
        <div className="col-span-12 lg:col-span-8 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl flex flex-col justify-between space-y-4">
          
          {isTelemetryLoading ? (
            <div className="flex flex-col items-center justify-center flex-grow py-12 space-y-2">
              <Loader2 className="h-6 w-6 text-sky-400 animate-spin" />
              <span className="text-xs text-slate-400 font-semibold">Generating Dynamic Scenario...</span>
            </div>
          ) : telemetryError ? (
            <div className="flex flex-col items-center justify-center flex-grow py-12 text-center space-y-1">
              <AlertTriangle className="h-6 w-6 text-amber-500 animate-pulse" />
              <span className="text-xs text-slate-400 font-semibold">Scenario Engine Offline</span>
              <span className="text-[10px] text-slate-500 font-mono">{telemetryError}</span>
            </div>
          ) : scenarioData ? (
            <>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full animate-pulse ${
                    scenarioData.status_color === "emerald" ? "bg-emerald-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]" :
                    scenarioData.status_color === "amber" ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]" :
                    "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"
                  }`} />
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-400">
                    Current Situation
                  </span>
                </div>
                <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-sky-400" /> Updated: Just now
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-[36px] font-extrabold text-white tracking-tight leading-none">
                      {scenarioData.headline}
                    </h1>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold flex items-center gap-1 ${currentColors.bg} ${currentColors.border} ${currentColors.text}`}>
                      <AlertTriangle className="h-3 w-3" /> {scenarioData.risk_level.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[15px] font-medium text-slate-300 leading-normal">
                    {scenarioData.description}
                  </p>
                  {scenarioData.selection_rationale && (
                    <p className="text-[11px] font-semibold text-slate-500 italic font-mono pt-1">
                      Rationale: {scenarioData.selection_rationale}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05] min-w-[110px]">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Location</span>
                    <span className="text-[15px] font-extrabold text-white mt-0.5 block flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-sky-400" /> {scenarioData.city}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05] min-w-[110px]">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">At Risk</span>
                    <span className="text-[15px] font-extrabold text-sky-400 mt-0.5 block flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {atRiskCount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : null}

          <div className="pt-2 border-t border-white/[0.08] flex justify-end">
            <RunSimulationButton />
          </div>
        </div>

        {/* RIGHT 30% (4 COLS): LIVE WEATHER */}
        <div className="col-span-12 lg:col-span-4 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h2 className="text-[24px] font-extrabold text-white flex items-center gap-2 tracking-tight leading-none">
              <CloudRain className="h-4.5 w-4.5 text-sky-400" /> Live Weather
            </h2>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          {isTelemetryLoading ? (
            <div className="flex flex-col items-center justify-center flex-grow py-6 space-y-2">
              <Loader2 className="h-5 w-5 text-sky-400 animate-spin" />
              <span className="text-xs text-slate-400 font-semibold">Loading Live Telemetry...</span>
            </div>
          ) : telemetryError ? (
            <div className="flex flex-col items-center justify-center flex-grow py-6 text-center space-y-1">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <span className="text-xs text-slate-400 font-semibold">Telemetry Offline</span>
              <span className="text-[10px] text-slate-500 font-mono">{telemetryError}</span>
            </div>
          ) : weatherData && scenarioData ? (
            <div className="grid grid-cols-2 gap-3 text-xs my-auto">
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                <span className="text-[9px] font-bold text-slate-400 block">Humidity</span>
                <span className="text-[15px] font-extrabold text-white mt-0.5 block font-mono">
                  {weatherData.humidity}%
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                <span className="text-[9px] font-bold text-slate-400 block">Wind Speed</span>
                <span className="text-[15px] font-extrabold text-white mt-0.5 block font-mono">
                  {weatherData.wind_speed.toFixed(1)} m/s
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                <span className="text-[9.5px] font-bold text-slate-400 block truncate" title={scenarioData.river}>{scenarioData.river}</span>
                <span className="text-[15px] font-extrabold text-amber-400 mt-0.5 block font-mono">
                  {scenarioData.river_level}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                <span className="text-[9px] font-bold text-slate-400 block">Temperature</span>
                <span className="text-[15px] font-extrabold text-white mt-0.5 block font-mono">
                  {weatherData.temperature.toFixed(1)}°C
                </span>
              </div>
            </div>
          ) : null}
        </div>

      </section>

      {/* ==============================================================
          2. AI Prediction & Risk Analysis
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-sky-400/30 p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
                <Cpu className="h-4 w-4 text-sky-400" />
              </div>
              <h2 className="text-[24px] font-extrabold text-white tracking-tight leading-none">
                AI Prediction &amp; Risk Analysis
              </h2>
            </div>
            {predictionData && !isTelemetryLoading && !telemetryError && (
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full border flex items-center gap-1 ${
                predictionData.impact === "Critical" ? "bg-red-500/15 border-red-500/30 text-red-400" :
                predictionData.impact === "High" ? "bg-orange-500/15 border-orange-500/30 text-orange-400" :
                predictionData.impact === "Moderate" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                "bg-sky-500/15 border-sky-400/30 text-sky-400"
              }`}>
                <Sparkles className="h-3 w-3" /> Risk: {predictionData.impact}
              </span>
            )}
          </div>

          {isTelemetryLoading ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-2">
              <Loader2 className="h-6 w-6 text-sky-400 animate-spin" />
              <span className="text-xs text-slate-400 font-semibold">Running AI Predictive Models...</span>
            </div>
          ) : telemetryError ? (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-1">
              <AlertTriangle className="h-6 w-6 text-amber-500" />
              <span className="text-xs text-slate-400 font-semibold">Prediction System Offline</span>
              <span className="text-[10px] text-slate-500 font-mono">{telemetryError}</span>
            </div>
          ) : predictionData ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Flood Probability</span>
                  <span className="text-[22px] font-extrabold text-sky-400 font-mono mt-1 block leading-none">
                    {predictionData.probability}%
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estimated Impact</span>
                  <span className="text-[22px] font-extrabold text-amber-400 font-mono mt-1 block leading-none">
                    {predictionData.impact}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Time Remaining</span>
                  <span className="text-[22px] font-extrabold text-red-400 font-mono mt-1 block leading-none">
                    {predictionData.time_remaining}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Confidence Score</span>
                  <span className="text-[22px] font-extrabold text-emerald-400 font-mono mt-1 block leading-none">
                    {predictionData.confidence}%
                  </span>
                </div>
              </div>

              {predictionData.reason && (
                <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-400 flex-shrink-0">
                    AI Rationale Summary:
                  </span>
                  <span className="text-xs font-semibold text-slate-200">
                    {predictionData.reason}
                  </span>
                </div>
              )}
            </>
          ) : null}
        </div>
      </section>

      {/* ==============================================================
          3. AI RECOMMENDED ACTIONS (COMPACT ACTION CARDS)
          ============================================================= */}
      <section className="w-full space-y-4">
        <h2 className="text-[24px] font-extrabold text-white tracking-tight leading-none">
          AI Recommended Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isTelemetryLoading ? (
            <div className="col-span-4 flex flex-col items-center justify-center py-6 space-y-2 bg-gray-900/50 border border-white/[0.05] rounded-2xl h-[90px]">
              <Loader2 className="h-5 w-5 text-sky-400 animate-spin" />
              <span className="text-xs text-slate-400 font-semibold">Generating recommendations…</span>
            </div>
          ) : telemetryError ? (
            <div className="col-span-4 flex flex-col items-center justify-center py-6 text-center space-y-1 bg-gray-900/50 border border-white/[0.05] rounded-2xl h-[90px]">
              <AlertTriangle className="h-5 w-5 text-amber-500 animate-pulse" />
              <span className="text-xs text-slate-400 font-semibold font-sans">Failed to load recommendations</span>
            </div>
          ) : actionsData ? (
            actionsData.map((action, idx) => {
              const IconComponent = iconMap[action.type] || ShieldAlert;
              const styles = actionCardStyles[action.type] || actionCardStyles.evacuate;

              return (
                <div
                  key={idx}
                  className={`h-[90px] p-3 rounded-2xl bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] shadow-md flex items-center justify-between gap-2.5 transition-all ${styles.hover}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 ${styles.iconBg}`}>
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-extrabold text-white truncate" title={action.title}>{action.title}</h3>
                      <p className="text-[11px] text-slate-300 truncate leading-none mt-0.5" title={action.detail}>{action.detail}</p>
                    </div>
                  </div>

                  <Button
                    variant={action.type === "rescue" ? "primary" : action.type === "evacuate" ? "danger" : "primary"}
                    size="sm"
                    className={`px-3.5 py-1.5 text-xs rounded-full font-extrabold flex-shrink-0 ${
                      action.type === "hospital" ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_0_10px_rgba(245,158,11,0.3)] border-0" :
                      action.type === "shelter" ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-[0_0_10px_rgba(34,197,94,0.3)] border-0" :
                      action.type === "rescue" ? "shadow-[0_0_10px_rgba(56,189,248,0.3)]" :
                      "shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                    }`}
                    onClick={() => {
                      const userRole = localStorage.getItem("cascade_token") || "Viewer";
                      if (userRole === "Viewer") {
                        pushToast("Forbidden. Viewer role cannot execute actions.", "error");
                        return;
                      }
                      pushToast(`Action Executed: ${action.title}`, "success");
                    }}
                  >
                    {action.button_text}
                  </Button>
                </div>
              );
            })
          ) : null}
        </div>
      </section>

      {/* ==============================================================
          4. SMALL LIVE MAP PREVIEW (REDUCED HEIGHT, NO TIMELINE)
          ============================================================== */}
      <section className="w-full">
        <div className="rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h2 className="text-[24px] font-extrabold text-white tracking-tight leading-none">
                Live Map Preview
              </h2>
              <p className="text-[15px] text-slate-400 mt-1">
                Visual overview of current city situation. Open map for full incident controls.
              </p>
            </div>
            
            <Link href="/map">
              <Button variant="primary" size="md" className="gap-2 rounded-full font-extrabold text-xs">
                Open Live Map <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Reduced height map container */}
          <div className="h-[220px] w-full rounded-2xl overflow-hidden border border-white/[0.08] relative bg-[#060a12]">
            <MapContainer
              height="h-full"
              weatherData={weatherData}
              predictionData={predictionData}
              assets={scenarioData?.assets}
              roads={scenarioData?.roads}
            />
          </div>
        </div>
      </section>

    </div>
  );
}
