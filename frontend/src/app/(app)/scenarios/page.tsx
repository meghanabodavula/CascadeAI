"use client";

import { useEffect, useRef, useState } from "react";
import { useCascadeStore } from "@/store/cascade.store";
import { API_BASE } from "@/lib/api";
import {
  Play, Pause, RotateCcw, CloudRain, Shield, AlertTriangle,
  Waves, Wind, Users, CheckCircle2, Circle, Sparkles, AlertCircle, RefreshCw
} from "lucide-react";
import { Button, Card, CardHeader, CardTitle, CardContent, Separator, Badge, Skeleton } from "@/components/ui";

// ==============================================================
// Simulation Page — Scenario Workbench (Phase 3 + Phase 4 Engine)
// Vijayawada Causal Flood Cascade Simulation & AI Recommendations
// ==============================================================

interface ConsequenceStep {
  step: number;
  time: string;
  title: string;
  description: string;
  status: "normal" | "stressed" | "critical" | "failed"; // Green, Yellow, Orange, Red
  assetImpacted: string;
}

const CONSEQUENCES: ConsequenceStep[] = [
  {
    step: 0,
    time: "T+00m",
    title: "Heavy Rainfall Peak",
    description: "Extreme precipitation triggers high storm run-off rates in Vijayawada drainage canals.",
    status: "stressed",
    assetImpacted: "All Catchment Sensors",
  },
  {
    step: 1,
    time: "T+15m",
    title: "Krishna River Overflow",
    description: "Spillway discharge breaches bank level at Krishnalanka protection zone.",
    status: "stressed",
    assetImpacted: "Krishnalanka Protection Shelter (VJ-SHEL-3)",
  },
  {
    step: 2,
    time: "T+30m",
    title: "Low-Lying Road Closure",
    description: "Krishnalanka highway subways flooded. 3 arterial road segments closed.",
    status: "critical",
    assetImpacted: "Patamata Emergency Shelter (VJ-SHEL-2)",
  },
  {
    step: 3,
    time: "T+45m",
    title: "Ambulance Routes Delayed",
    description: "Diverted traffic causes 18-minute emergency responder transit delay.",
    status: "stressed",
    assetImpacted: "NRI General Hospital (VJ-HOSP-2)",
  },
  {
    step: 4,
    time: "T+01h 00m",
    title: "Hospital ER Overload",
    description: "NRI Hospital ER capacity overwhelmed due to delayed patient intakes.",
    status: "failed",
    assetImpacted: "NRI General Hospital (VJ-HOSP-2)",
  },
  {
    step: 5,
    time: "T+01h 30m",
    title: "Shelter Capacity Exceeded",
    description: "Patamata shelter reaches 99% load. Evacuee surge overflows backup systems.",
    status: "failed",
    assetImpacted: "Patamata Emergency Shelter (VJ-SHEL-2)",
  },
  {
    step: 6,
    time: "T+02h 00m",
    title: "Food Supply Delay",
    description: "Waterlogged Autonagar access lines delay emergency supply logistics.",
    status: "stressed",
    assetImpacted: "Autonagar Fire Station (VJ-FIRE-2)",
  },
  {
    step: 7,
    time: "T+03h 00m",
    title: "Waterborne Infection Risk",
    description: "Submerged sewer lines raise public disease vectors in low-lying sectors.",
    status: "stressed",
    assetImpacted: "Government General Hospital (VJ-HOSP-1)",
  },
];

const STATE_BADGE_CLASSES = {
  normal: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  stressed: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  critical: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  failed: "bg-red-500/20 text-red-400 border-red-500/30",
};

const PRIORITY_COLOR: Record<string, string> = {
  critical: "border-l-state-failed",
  high: "border-l-state-critical",
  medium: "border-l-state-stressed",
  low: "border-l-state-normal",
};

export default function ScenariosPage() {
  const {
    simulationStep,
    isSimulating,
    simulationParams,
    setSimulationParams,
    setSimulationStep,
    setIsSimulating,
    resetSimulation,
  } = useCascadeStore();

  const [aiResponse, setAiResponse] = useState<any>(null);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);
  const [errorAI, setErrorAI] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Core API call to analyze parameters using Gemini backend router
  const fetchAIAnalysis = async () => {
    setIsLoadingAI(true);
    setErrorAI(null);
    try {
      const response = await fetch(`${API_BASE}/api/v1/scenarios/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(simulationParams),
      });
      if (!response.ok) throw new Error("FastAPI connection refused.");
      const json = await response.json();
      if (json.success) {
        setAiResponse(json.data);
      } else {
        throw new Error(json.error?.message || "Analysis failed.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorAI("AI Engine unavailable. (FastAPI backend must be running on port 8000)");
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Trigger simulation playback loop
  useEffect(() => {
    if (isSimulating) {
      timerRef.current = setInterval(() => {
        setSimulationStep(simulationStep + 1);
      }, 3000); // 3 seconds per step for snappy demo
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    if (simulationStep >= CONSEQUENCES.length - 1) {
      setIsSimulating(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isSimulating, simulationStep]);

  // Automatically fetch AI emergency recommendations when simulation finishes
  useEffect(() => {
    if (simulationStep === CONSEQUENCES.length - 1 && !isSimulating) {
      fetchAIAnalysis();
    }
  }, [simulationStep, isSimulating]);

  const handleStart = () => {
    if (simulationStep >= CONSEQUENCES.length - 1) {
      setSimulationStep(0);
      setAiResponse(null);
    }
    setIsSimulating(true);
  };

  const handlePause = () => {
    setIsSimulating(false);
  };

  const handleReset = () => {
    resetSimulation();
    setAiResponse(null);
    setErrorAI(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Disaster Scenarios</h1>
          <p className="text-sm text-text-muted mt-0.5">
            Adjust weather and water conditions to test how your city responds.
          </p>
        </div>
      </div>

      {/* ---- Main 3-column Layout ---- */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Column: Parameter controls (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CloudRain className="h-4 w-4 text-accent-cyan" />
                Weather &amp; River Settings
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              
              {/* Slider 1: Rainfall */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-text-secondary uppercase flex items-center gap-1.5">
                    <CloudRain className="h-3.5 w-3.5 text-text-muted" /> Rainfall Intensity
                  </label>
                  <span className="font-mono text-xs text-accent-cyan font-bold">
                    {simulationParams.rainfall} mm/hr
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={simulationParams.rainfall}
                  onChange={(e) => setSimulationParams({ rainfall: parseInt(e.target.value) })}
                  disabled={isSimulating}
                  className="w-full h-1 bg-bg-elevated rounded-lg appearance-none cursor-pointer accent-accent-cyan disabled:opacity-50"
                />
              </div>

              {/* Slider 2: River Water Level */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-text-secondary uppercase flex items-center gap-1.5">
                    <Waves className="h-3.5 w-3.5 text-text-muted" /> River Level
                  </label>
                  <span className="font-mono text-xs text-accent-cyan font-bold">
                    {simulationParams.riverLevel.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.1"
                  value={simulationParams.riverLevel}
                  onChange={(e) => setSimulationParams({ riverLevel: parseFloat(e.target.value) })}
                  disabled={isSimulating}
                  className="w-full h-1 bg-bg-elevated rounded-lg appearance-none cursor-pointer accent-accent-cyan disabled:opacity-50"
                />
              </div>

              {/* Slider 3: Wind Speed */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-text-secondary uppercase flex items-center gap-1.5">
                    <Wind className="h-3.5 w-3.5 text-text-muted" /> Wind Speed
                  </label>
                  <span className="font-mono text-xs text-accent-cyan font-bold">
                    {simulationParams.windSpeed} km/h
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={simulationParams.windSpeed}
                  onChange={(e) => setSimulationParams({ windSpeed: parseInt(e.target.value) })}
                  disabled={isSimulating}
                  className="w-full h-1 bg-bg-elevated rounded-lg appearance-none cursor-pointer accent-accent-cyan disabled:opacity-50"
                />
              </div>

              {/* Selector: Population Density */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-text-secondary uppercase flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-text-muted" /> Population Density
                </label>
                <select
                  value={simulationParams.density}
                  onChange={(e) => setSimulationParams({ density: e.target.value as any })}
                  disabled={isSimulating}
                  className="w-full rounded-lg border border-border-dim bg-bg-elevated px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-cyan disabled:opacity-50"
                >
                  <option value="low">Low Density Areas</option>
                  <option value="medium">Medium Density Areas</option>
                  <option value="high">High Density Areas (Krishnalanka Bunds)</option>
                </select>
              </div>

              <Separator />

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  {!isSimulating ? (
                    <Button variant="primary" onClick={handleStart} className="gap-2">
                      <Play className="h-4 w-4 fill-current" />
                      {simulationStep > 0 ? "Resume" : "Start Simulation"}
                    </Button>
                  ) : (
                    <Button variant="secondary" onClick={handlePause} className="gap-2 border-accent-cyan/20">
                      <Pause className="h-4 w-4 fill-current" />
                      Pause
                    </Button>
                  )}
                  <Button variant="secondary" onClick={handleReset} className="gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </div>
              </div>

            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Consequence timeline (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row justify-between items-center border-b border-border-dim/40 pb-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Circle className="h-3.5 w-3.5 text-accent-cyan" />
                Consequence Stepper
              </CardTitle>
              <Badge variant="outline">
                Step {simulationStep + 1}/8
              </Badge>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4 max-h-[550px]">
              <div className="relative border-l border-border-dim/80 ml-2 pl-4 space-y-4 pb-2">
                {CONSEQUENCES.map((c) => {
                  const isCurrent = c.step === simulationStep;
                  const isPassed = c.step < simulationStep;
                  const isFuture = c.step > simulationStep;

                  return (
                    <div
                      key={c.step}
                      className={`relative transition-all duration-300 ${
                        isCurrent ? "opacity-100 scale-[1.01]" : isPassed ? "opacity-75" : "opacity-40"
                      }`}
                    >
                      <span className={`absolute -left-[23px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-bg-base border ${
                        isCurrent ? "border-accent-cyan animate-pulse ring-2 ring-accent-cyan/10" :
                        isPassed ? "border-emerald-500 text-emerald-400" :
                        "border-border-dim text-text-muted"
                      }`}>
                        {isPassed ? (
                          <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                        ) : (
                          <Circle className={`h-2 w-2 ${isCurrent ? "text-accent-cyan fill-accent-cyan" : "text-text-muted"}`} />
                        )}
                      </span>

                      <div className={`p-3 rounded-lg border text-xs transition-all duration-300 ${
                        isCurrent ? "bg-bg-elevated border-accent-cyan/40" : "bg-bg-surface/50 border-border-dim"
                      }`}>
                        <div className="flex justify-between items-center mb-1 gap-2">
                          <span className="font-bold text-text-primary">{c.title}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border ${
                            isFuture ? "bg-bg-elevated text-text-muted border-border-dim" : STATE_BADGE_CLASSES[c.status]
                          }`}>
                            {isFuture ? "Pending" : c.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-secondary leading-relaxed">{c.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Emergency Response Panel (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          <Card className="h-full flex flex-col justify-between min-h-[550px]">
            <CardHeader className="border-b border-border-dim/40 pb-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-accent-cyan" />
                AI Consequence Advisor
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 pt-4 overflow-y-auto max-h-[480px]">
              
              {/* ---- State: Locked/Waiting for simulation to finish ---- */}
              {simulationStep < CONSEQUENCES.length - 1 && !isLoadingAI && !aiResponse && (
                <div className="flex flex-col items-center justify-center h-64 text-center p-6 gap-3">
                  <div className="h-10 w-10 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-text-secondary uppercase">Analysis Suspended</h4>
                    <p className="text-[11px] text-text-muted mt-1 leading-relaxed max-w-[220px] mx-auto">
                      Wait for the simulation cascade to reach T+3h to compile consequence analysis.
                    </p>
                  </div>
                </div>
              )}

              {/* ---- State: Loading AI response ---- */}
              {isLoadingAI && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <Skeleton className="h-14 rounded-lg" />
                    <Skeleton className="h-14 rounded-lg" />
                    <Skeleton className="h-14 rounded-lg" />
                    <Skeleton className="h-14 rounded-lg" />
                  </div>
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-16 rounded-lg" />
                  <Skeleton className="h-16 rounded-lg" />
                </div>
              )}

              {/* ---- State: Error handling ---- */}
              {errorAI && !isLoadingAI && (
                <div className="rounded-lg border border-state-failed/20 bg-state-failed/5 p-4 space-y-3">
                  <div className="flex gap-2">
                    <AlertCircle className="h-4 w-4 text-state-failed flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-state-failed leading-relaxed">
                      <strong>AI Connection Error:</strong> {errorAI}
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={fetchAIAnalysis} className="w-full gap-1.5">
                    <RefreshCw className="h-3 w-3" /> Retry Analysis
                  </Button>
                </div>
              )}

              {/* ---- State: Successfully rendered response ---- */}
              {aiResponse && !isLoadingAI && !errorAI && (
                <div className="space-y-4 animate-fade-in text-xs">
                  {/* Risk breakdown grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-lg bg-bg-elevated border border-border-dim text-center">
                      <span className="text-[10px] text-text-muted block font-semibold uppercase">Risk Score</span>
                      <span className="font-mono text-lg font-bold text-state-failed">{aiResponse.risk_score}/100</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-bg-elevated border border-border-dim text-center">
                      <span className="text-[10px] text-text-muted block font-semibold uppercase">Confidence</span>
                      <span className="font-mono text-lg font-bold text-accent-cyan">{aiResponse.confidence}%</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-bg-elevated border border-border-dim text-center">
                      <span className="text-[10px] text-text-muted block font-semibold uppercase">Affected Pop</span>
                      <span className="font-mono text-sm font-bold text-text-primary">{aiResponse.population_affected}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-bg-elevated border border-border-dim text-center">
                      <span className="text-[10px] text-text-muted block font-semibold uppercase">Impact Est</span>
                      <span className="font-mono text-sm font-bold text-text-primary">{aiResponse.economic_impact}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-2.5 rounded-lg bg-bg-elevated border border-border-dim">
                    <span className="font-semibold text-text-secondary">Est. Recovery Time</span>
                    <span className="font-mono text-text-primary font-bold">{aiResponse.recovery_time}</span>
                  </div>

                  <Separator />

                  {/* Recommendations */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="section-title">AI Recommendations</span>
                      <Button variant="ghost" size="sm" onClick={fetchAIAnalysis} className="h-6 px-2 text-[10px] text-accent-cyan gap-1">
                        <RefreshCw className="h-2.5 w-2.5 animate-pulse-slow" /> Regenerate
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      {aiResponse.recommendations?.map((rec: any, idx: number) => (
                        <div key={idx} className={`p-3 rounded-lg border border-l-4 border-border-dim bg-bg-surface ${PRIORITY_COLOR[rec.priority]}`}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-text-primary">{rec.title}</span>
                            <Badge variant="outline" className="text-[8px] uppercase tracking-wider px-1 py-0">{rec.priority}</Badge>
                          </div>
                          <p className="text-[11px] text-text-secondary leading-relaxed">{rec.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
