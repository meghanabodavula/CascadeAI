"use client";

import { useState, useEffect } from "react";
import {
  BarChart2, Download, Calendar, Thermometer, CloudRain, Shield, Activity,
  TrendingUp, RefreshCw, AlertTriangle, Loader2
} from "lucide-react";
import { Button } from "@/components/ui";
import { useCascadeStore } from "@/store/cascade.store";
import { API_BASE } from "@/lib/api";

interface HistoricalWeatherItem {
  date: string;
  temp: number;
  humidity: number;
  rainfall: number;
}

interface SimulationRunItem {
  run_id: string;
  timestamp: string;
  severity: string;
  nodes_affected: number;
  duration: string;
}

interface RiskTrendItem {
  time: string;
  score: number;
}

interface PredictionAccuracy {
  overall_accuracy: number;
  true_positives: number;
  false_positives: number;
  false_negatives: number;
  precision: number;
  recall: number;
}

interface AnalyticsData {
  city: string;
  historical_weather: HistoricalWeatherItem[];
  simulation_history: SimulationRunItem[];
  risk_trend: RiskTrendItem[];
  prediction_accuracy: PredictionAccuracy;
}

// ==============================================================
// Analytics Dashboard — Historical Disaster Log & Risk Telemetry
// Renders premium SVG charts, localized grid heatmaps, accuracy grids
// ==============================================================

export default function AnalyticsPage() {
  const { pushToast } = useCascadeStore();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const fetchAnalytics = () => {
    setLoading(true);
    const token = localStorage.getItem("cascade_token") || "Viewer";
    const headers = { "Authorization": `Bearer ${token}` };

    fetch(`${API_BASE}/api/v1/analytics?city=Vijayawada`, { headers })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Analytics API error status: " + res.status);
        }
        return res.json();
      })
      .then((payload) => {
        setData(payload);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportCSV = async () => {
    setIsExporting(true);
    pushToast("Generating and downloading CSV Export...", "info");
    try {
      const token = localStorage.getItem("cascade_token") || "Viewer";
      const headers = { "Authorization": `Bearer ${token}` };

      const response = await fetch(`${API_BASE}/api/v1/analytics/export?city=Vijayawada`, { headers });
      if (!response.ok) {
        throw new Error("Failed to export CSV: " + response.statusText);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "CascadeAI_Analytics_Vijayawada.csv");
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      pushToast("Historical CSV downloaded successfully.", "success");
    } catch (err: any) {
      pushToast(err.message, "error");
    } finally {
      setIsExporting(false);
    }
  };

  // Pre-configured grid mapping for city localized flood heatmap
  const heatmapGrid = [
    { label: "Sector A1", value: 85, level: "Critical", color: "bg-red-500/80 shadow-[0_0_10px_rgba(239,68,68,0.3)]" },
    { label: "Sector A2", value: 62, level: "High", color: "bg-orange-500/70 shadow-[0_0_10px_rgba(249,115,22,0.3)]" },
    { label: "Sector A3", value: 20, level: "Low", color: "bg-emerald-500/40" },
    { label: "Sector B1", value: 74, level: "High", color: "bg-orange-500/70 shadow-[0_0_10px_rgba(249,115,22,0.3)]" },
    { label: "Sector B2", value: 92, level: "Critical", color: "bg-red-500/90 shadow-[0_0_12px_rgba(239,68,68,0.5)]" },
    { label: "Sector B3", value: 45, level: "Moderate", color: "bg-amber-500/50" },
    { label: "Sector C1", value: 12, level: "Low", color: "bg-emerald-500/40" },
    { label: "Sector C2", value: 38, level: "Moderate", color: "bg-amber-500/50" },
    { label: "Sector C3", value: 55, level: "Moderate", color: "bg-amber-500/60" },
    { label: "Sector D1", value: 81, level: "Critical", color: "bg-red-500/80 shadow-[0_0_10px_rgba(239,68,68,0.3)]" },
    { label: "Sector D2", value: 95, level: "Critical", color: "bg-red-500/95 shadow-[0_0_15px_rgba(239,68,68,0.6)]" },
    { label: "Sector D3", value: 68, level: "High", color: "bg-orange-500/70 shadow-[0_0_10px_rgba(249,115,22,0.3)]" }
  ];

  return (
    <div className="w-full min-h-screen py-8 px-6 space-y-8 bg-[#030712] font-sans flex flex-col justify-start overflow-y-auto animate-fade-in text-white">

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-none flex items-center gap-3">
            <BarChart2 className="h-8 w-8 text-sky-400" /> Historical Analytics
          </h1>
          <p className="text-[15px] text-slate-400 mt-1.5">
            Aggregated disaster metrics, predictive engine accuracy logs, and risk trajectory trends.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="md"
            className="text-slate-400 hover:text-white border border-white/[0.08] rounded-xl"
            onClick={fetchAnalytics}
          >
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>

          <Button
            variant="primary"
            size="md"
            loading={isExporting}
            className="gap-2 rounded-xl font-bold bg-gradient-to-r from-sky-500 to-blue-600 shadow-[0_0_15px_rgba(56,189,248,0.25)]"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-3">
          <Loader2 className="h-8 w-8 text-sky-400 animate-spin" />
          <span className="text-sm text-slate-400 font-semibold">Analyzing historical logs...</span>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-32 text-center space-y-2">
          <AlertTriangle className="h-8 w-8 text-amber-500 animate-pulse" />
          <span className="text-sm text-slate-400 font-semibold">Analytics engine connection failure</span>
          <span className="text-xs text-slate-500 font-mono">{error}</span>
        </div>
      ) : data ? (
        <div className="space-y-8">

          {/* 1. METRICS GRID & HEATMAP */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* ACCURACY & METRICS CARD (7 COLS) */}
            <div className="col-span-12 lg:col-span-7 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-5 flex flex-col justify-between">
              <div className="border-b border-white/[0.08] pb-3 flex items-center gap-2">
                <Shield className="h-5 w-5 text-sky-400" />
                <h2 className="text-[20px] font-extrabold text-white">AI Prediction Accuracy &amp; Quality</h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Overall Accuracy</span>
                  <span className="text-[26px] font-extrabold text-sky-400 mt-1 block font-mono">
                    {data.prediction_accuracy.overall_accuracy}%
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Precision Rate</span>
                  <span className="text-[26px] font-extrabold text-emerald-400 mt-1 block font-mono">
                    {data.prediction_accuracy.precision}%
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recall Rate</span>
                  <span className="text-[26px] font-extrabold text-amber-400 mt-1 block font-mono">
                    {data.prediction_accuracy.recall}%
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">True Positives</span>
                  <span className="text-[20px] font-extrabold text-white mt-1 block font-mono">
                    {data.prediction_accuracy.true_positives} cases
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">False Positives</span>
                  <span className="text-[20px] font-extrabold text-red-400 mt-1 block font-mono">
                    {data.prediction_accuracy.false_positives} cases
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">False Negatives</span>
                  <span className="text-[20px] font-extrabold text-red-500 mt-1 block font-mono">
                    {data.prediction_accuracy.false_negatives} cases
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.05] text-xs text-slate-400 font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-sky-400" /> Evaluation Window: Last 30-day monitoring period
              </div>
            </div>

            {/* SECTOR RISK HEATMAP (5 COLS) */}
            <div className="col-span-12 lg:col-span-5 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
              <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
                <h2 className="text-[20px] font-extrabold text-white flex items-center gap-2">
                  <Activity className="h-4.5 w-4.5 text-sky-400" /> Localized Risk Heatmap
                </h2>
                <span className="text-[10px] font-extrabold text-red-400 uppercase tracking-wider">Live</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {heatmapGrid.map((sector, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl flex flex-col justify-between h-[75px] transition-all hover:scale-[1.03] cursor-help border border-white/[0.04] bg-slate-950/70`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 leading-none">{sector.label}</span>
                    <div className="flex items-center justify-between gap-1 mt-1.5">
                      <span className="text-[14px] font-mono font-extrabold text-white">{sector.value}%</span>
                      <span className={`h-3 w-3 rounded-full ${sector.color}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </section>

          {/* 2. CHARTS SECTION (HISTORICAL WEATHER & RISK TREND) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* HISTORICAL WEATHER CHART (7 COLS) */}
            <div className="col-span-12 lg:col-span-7 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
              <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
                <h2 className="text-[20px] font-extrabold text-white flex items-center gap-2">
                  <CloudRain className="h-4.5 w-4.5 text-sky-400" /> Historical Rainfall Profile (Last 7 Days)
                </h2>
              </div>

              {/* Premium custom SVG Rainfall chart */}
              <div className="relative h-[180px] w-full border-b border-white/[0.08] pt-2 flex items-end justify-between">
                <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="25%" x2="100%" y2="25%" stroke="white" strokeWidth="0.5" strokeOpacity="0.05" />
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="0.5" strokeOpacity="0.05" />
                  <line x1="0" y1="75%" x2="100%" y2="75%" stroke="white" strokeWidth="0.5" strokeOpacity="0.05" />

                  {/* Rainfall Line Path */}
                  <path
                    d={`M ${data.historical_weather.map((item, idx) => {
                      const x = (idx / 6) * 100;
                      // Max scale rainfall at 60mm
                      const y = 100 - (item.rainfall / 60) * 80;
                      return `%${x} %${y}`;
                    }).join(" L ").replace(/%/g, "")}`}
                    fill="none"
                    stroke="url(#skyGradient)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="skyGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#2563eb" />
                    </linearGradient>
                  </defs>

                  {/* Data Points */}
                  {data.historical_weather.map((item, idx) => {
                    const cx = `${(idx / 6) * 100}%`;
                    const cy = `${100 - (item.rainfall / 60) * 80}%`;
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r="5"
                        className="fill-sky-400 stroke-slate-900 stroke-[2] cursor-pointer hover:r-7 transition-all"
                      />
                    );
                  })}
                </svg>

                {/* X Axis Labels */}
                {data.historical_weather.map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center flex-1 text-[10px] text-slate-400 font-bold z-10">
                    <span className="text-white font-mono">{item.rainfall}mm</span>
                    <span className="mt-1 font-sans">{item.date.split("-").slice(1).join("/")}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RISK TREND CARD (5 COLS) */}
            <div className="col-span-12 lg:col-span-5 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
              <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
                <h2 className="text-[20px] font-extrabold text-white flex items-center gap-2">
                  <TrendingUp className="h-4.5 w-4.5 text-sky-400" /> Risk Score Trend (Last 6 Hours)
                </h2>
              </div>

              {/* Premium custom SVG Risk Score Area chart */}
              <div className="relative h-[180px] w-full border-b border-white/[0.08] pt-2 flex items-end justify-between">
                <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="33%" x2="100%" y2="33%" stroke="white" strokeWidth="0.5" strokeOpacity="0.05" />
                  <line x1="0" y1="66%" x2="100%" y2="66%" stroke="white" strokeWidth="0.5" strokeOpacity="0.05" />

                  {/* Area fill */}
                  <path
                    d={`M 0 100 L ${data.risk_trend.map((item, idx) => {
                      const x = (idx / 5) * 100;
                      const y = 100 - item.score;
                      return `${x} ${y}`;
                    }).join(" L ")} L 100 100 Z`}
                    fill="url(#riskAreaGradient)"
                  />

                  {/* Line stroke */}
                  <path
                    d={`M ${data.risk_trend.map((item, idx) => {
                      const x = (idx / 5) * 100;
                      const y = 100 - item.score;
                      return `%${x} %${y}`;
                    }).join(" L ").replace(/%/g, "")}`}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="3"
                  />

                  <defs>
                    <linearGradient id="riskAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Data Points */}
                  {data.risk_trend.map((item, idx) => {
                    const cx = `${(idx / 5) * 100}%`;
                    const cy = `${100 - item.score}%`;
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r="4"
                        className="fill-red-500 stroke-slate-900 stroke-[2]"
                      />
                    );
                  })}
                </svg>

                {/* X Axis Labels */}
                {data.risk_trend.map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center flex-1 text-[10px] text-slate-400 font-bold z-10">
                    <span className="text-white font-mono">{item.score}%</span>
                    <span className="mt-1 font-sans">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

          </section>

          {/* 3. SIMULATION RUN HISTORY (FULL WIDTH) */}
          <section className="w-full">
            <div className="rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl space-y-4">
              <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
                <h2 className="text-[20px] font-extrabold text-white flex items-center gap-2">
                  <Activity className="h-4.5 w-4.5 text-sky-400" /> Simulation Run Logs &amp; History
                </h2>
              </div>

              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse text-xs font-sans text-slate-300">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-slate-400 uppercase tracking-wider font-bold">
                      <th className="py-3 px-4">Run ID</th>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Severity Level</th>
                      <th className="py-3 px-4">Infrastructure Affected</th>
                      <th className="py-3 px-4">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {data.simulation_history.map((run) => (
                      <tr key={run.run_id} className="hover:bg-white/[0.02] transition-all">
                        <td className="py-3.5 px-4 font-mono font-extrabold text-white">{run.run_id}</td>
                        <td className="py-3.5 px-4">{run.timestamp}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                            run.severity === "High" ? "bg-red-500/15 border-red-500/30 text-red-400" :
                            "bg-amber-500/15 border-amber-500/30 text-amber-400"
                          }`}>
                            {run.severity}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono">{run.nodes_affected} nodes</td>
                        <td className="py-3.5 px-4">{run.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

        </div>
      ) : null}

    </div>
  );
}
