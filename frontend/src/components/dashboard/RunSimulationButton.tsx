"use client";

import { useState, useEffect, useRef } from "react";
import { Play, CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { Button, Progress } from "@/components/ui";
import { useCascadeStore, SIMULATION_ALERTS } from "@/store/cascade.store";

// ==============================================================
// RunSimulationButton — Drives the global simulation timeline
// Syncs step progress to Zustand so dashboard KPIs animate live
// ==============================================================

const WORKFLOW_STEPS = [
  { label: "Checking weather...",           time: "T+00m" },
  { label: "Checking river levels...",       time: "T+15m" },
  { label: "Checking roads...",              time: "T+30m" },
  { label: "Checking emergency routes...",  time: "T+45m" },
  { label: "Checking hospitals...",         time: "T+01h 15m" },
  { label: "Preparing city update...",      time: "T+02h 00m" },
];


export function RunSimulationButton() {
  const { setSimulationStep, setIsSimulating, isSimulating, pushAlert, resetSimulation, pushToast, refreshTelemetry, operatingMode, setOperatingMode } =
    useCascadeStore();

  const [stepIndex, setStepIndex] = useState(0);
  const [localRunning, setLocalRunning] = useState(false);
  const [done, setDone] = useState(false);
  const alertedSteps = useRef<Set<number>>(new Set());
  const toastedSteps = useRef<Set<number>>(new Set());

  // Sync local stepIndex → global store
  useEffect(() => {
    setSimulationStep(stepIndex);
    // Inject an alert for each new step (only once per step)
    if (localRunning && stepIndex > 0 && !alertedSteps.current.has(stepIndex)) {
      alertedSteps.current.add(stepIndex);
      const alert = SIMULATION_ALERTS[stepIndex - 1];
      if (alert) {
        pushAlert({
          ...alert,
          id: `${alert.id}-${Date.now()}`,
          timestamp: new Date().toISOString(),
        });
      }
    }

    // Trigger toast for step transitions
    if (localRunning && !toastedSteps.current.has(stepIndex)) {
      toastedSteps.current.add(stepIndex);
      if (stepIndex === 1) {
        pushToast("Rainfall peak reached. Transport routes in low-lying sectors stressed.", "warning");
      } else if (stepIndex === 2) {
        pushToast("Primary waterway spillway overflow: Low-lying sector inundation active.", "error");
      } else if (stepIndex === 3) {
        pushToast("Primary transit routes blocked. Ambulance routing delays reported.", "warning");
      } else if (stepIndex === 4) {
        pushToast("Critical infrastructure failure: Autonagar substation tripped.", "error");
      }
    }
  }, [stepIndex, setSimulationStep, pushAlert, localRunning, pushToast]);

  // Sync local running flag → global store
  useEffect(() => {
    setIsSimulating(localRunning);
  }, [localRunning, setIsSimulating]);

  // Auto-advance steps on interval
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (localRunning) {
      if (stepIndex < WORKFLOW_STEPS.length - 1) {
        timer = setTimeout(() => setStepIndex((prev) => prev + 1), 1800);
      } else {
        // Inject final alert
        if (!alertedSteps.current.has(WORKFLOW_STEPS.length - 1)) {
          alertedSteps.current.add(WORKFLOW_STEPS.length - 1);
          const finalAlert = SIMULATION_ALERTS[SIMULATION_ALERTS.length - 1];
          if (finalAlert) {
            pushAlert({
              ...finalAlert,
              id: `${finalAlert.id}-${Date.now()}`,
              timestamp: new Date().toISOString(),
            });
          }
        }
        timer = setTimeout(() => {
          setLocalRunning(false);
          setDone(true);
          pushToast("Simulation complete. Dynamic situation report and action plan generated.", "success");
        }, 2000);
      }
    }
    return () => clearTimeout(timer);
  }, [localRunning, stepIndex, pushAlert, pushToast]);

  const handleStart = () => {
    setOperatingMode("simulation");
    if (done) {
      refreshTelemetry();
    }
    setStepIndex(0);
    setLocalRunning(true);
    setDone(false);
    alertedSteps.current = new Set();
    toastedSteps.current = new Set();
    pushToast("Simulation started: Dynamic incident scenario activated.", "info");
  };

  const handleReset = () => {
    setOperatingMode("live");
    setStepIndex(0);
    setLocalRunning(false);
    setDone(false);
    alertedSteps.current = new Set();
    toastedSteps.current = new Set();
    resetSimulation();
    pushToast("Simulation reset: Domain statuses returned to baseline.", "info");
  };


  const progressPct = Math.round(((stepIndex + 1) / WORKFLOW_STEPS.length) * 100);

  return (
    <div className="relative flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        {done && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="gap-1.5 text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
        <Button
          variant="primary"
          size="sm"
          disabled={localRunning}
          onClick={handleStart}
          className="gap-2 shadow-glow-cyan font-bold"
        >
          {localRunning ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Running AI Simulation ({progressPct}%)
            </>
          ) : done ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Check Again
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Check What Happens Next
            </>
          )}
        </Button>
      </div>

      {localRunning && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-slate-950/95 border border-white/[0.08] p-3.5 rounded-2xl shadow-2xl space-y-2.5 animate-fade-in z-50">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-sky-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400 animate-ping" />
              {WORKFLOW_STEPS[stepIndex].label}
            </span>
            <span className="font-mono text-slate-400">{WORKFLOW_STEPS[stepIndex].time}</span>
          </div>

          <Progress value={progressPct} />

          <div className="space-y-1 pt-1 border-t border-white/[0.05] max-h-28 overflow-y-auto">
            {WORKFLOW_STEPS.map((s, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-1.5 text-[11px] transition-all duration-300 ${
                  idx === stepIndex
                    ? "text-white font-medium"
                    : idx < stepIndex
                    ? "text-emerald-400 opacity-80"
                    : "text-slate-400 opacity-40"
                }`}
              >
                {idx < stepIndex ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                ) : idx === stepIndex ? (
                  <Loader2 className="h-3 w-3 text-sky-400 animate-spin flex-shrink-0" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-700 flex-shrink-0 ml-0.5 mr-1" />
                )}
                <span className="truncate flex-1">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {done && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-[#0f172a]/95 border border-emerald-500/30 p-2.5 rounded-xl shadow-2xl animate-fade-in z-50">
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span className="font-semibold">City assessment complete. Overview updated.</span>
          </div>
        </div>
      )}

    </div>
  );
}

export default RunSimulationButton;