import { cn } from "@/lib/utils";
import { AlertTriangle, CloudRain, X } from "lucide-react";
import type { HazardEvent } from "@/types";

// ==============================================================
// HazardBanner — Light Theme Active Hazard Indicator
// ==============================================================

interface HazardBannerProps {
  hazard?: HazardEvent | null;
  className?: string;
}

const PLACEHOLDER_HAZARD: Partial<HazardEvent> | null = {
  id: "demo-1",
  name: "Vijayawada Monsoon Flood — Krishna River Overflow",
  hazard_type: "flood",
  severity: 0.72,
  status: "active",
  started_at: new Date(Date.now() - 2.5 * 3600000).toISOString(),
};

export function HazardBanner({ hazard = PLACEHOLDER_HAZARD as HazardEvent, className }: HazardBannerProps) {
  if (!hazard) {
    return (
      <div className={cn(
        "flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-card",
        className
      )}>
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-sm font-medium text-slate-600">No active hazard event. System monitoring.</span>
      </div>
    );
  }

  const severityPct = Math.round((hazard.severity ?? 0) * 100);
  const elapsedMs = Date.now() - new Date(hazard.started_at).getTime();
  const elapsedHrs = (elapsedMs / 3600000).toFixed(1);

  const severityColor =
    (hazard.severity ?? 0) > 0.75 ? "border-red-200 bg-red-50/60" :
    (hazard.severity ?? 0) > 0.5  ? "border-orange-200 bg-orange-50/60" :
    "border-amber-200 bg-amber-50/60";

  const dotColor =
    (hazard.severity ?? 0) > 0.75 ? "bg-red-600" :
    (hazard.severity ?? 0) > 0.5  ? "bg-orange-600" :
    "bg-amber-600";

  return (
    <div className={cn(
      "flex items-center gap-4 rounded-2xl border px-4 py-3.5 shadow-card transition-all",
      severityColor,
      className
    )}>
      {/* Pulse dot + icon */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={cn("h-2.5 w-2.5 rounded-full animate-pulse", dotColor)} />
        <CloudRain className="h-4 w-4 text-slate-700" />
      </div>

      {/* Hazard info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-bold text-slate-900 truncate">
            {hazard.name}
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-700">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Severity {severityPct}%
          </span>
          <span className="text-xs text-slate-500 font-mono">
            T+{elapsedHrs}h elapsed
          </span>
        </div>
      </div>

      {/* Dismiss */}
      <button
        className="flex-shrink-0 p-1 rounded-lg hover:bg-slate-200/50 text-slate-500 hover:text-slate-900 transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
