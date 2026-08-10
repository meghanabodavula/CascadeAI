"use client";

import { cn, domainLabel, priorityToColor, formatTime } from "@/lib/utils";
import { AlertTriangle, Info, Zap, Radio, BellOff } from "lucide-react";
import type { AlertItem, InterventionPriority } from "@/types";
import { useCascadeStore } from "@/store/cascade.store";

// ==============================================================
// AlertFeed — Live scrollable alert list (reads from Zustand store)
// Updates in real-time as the simulation progresses
// ==============================================================

// ---- Static seed alerts shown when no simulation is running ----
const SEED_ALERTS: AlertItem[] = [
  {
    id: "seed-1",
    domain: "transport",
    message: "Main road in Zone A closed due to flooding.",
    priority: "critical",
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
  },
  {
    id: "seed-2",
    domain: "health",
    message: "Hospitals are receiving more patients on southern routes.",
    priority: "high",
    timestamp: new Date(Date.now() - 7 * 60000).toISOString(),
  },
  {
    id: "seed-3",
    domain: "utilities",
    message: "Power station near river is at risk of water logging.",
    priority: "high",
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
  },
  {
    id: "seed-4",
    domain: "shelter",
    message: "Community shelter reaching 78% capacity.",
    priority: "medium",
    timestamp: new Date(Date.now() - 23 * 60000).toISOString(),
  },
  {
    id: "seed-5",
    domain: "food",
    message: "Food supply truck route waterlogged.",
    priority: "low",
    timestamp: new Date(Date.now() - 40 * 60000).toISOString(),
  },
];

const PRIORITY_ICONS: Record<InterventionPriority, React.ElementType> = {
  critical: Zap,
  high:     AlertTriangle,
  medium:   Radio,
  low:      Info,
};

const PRIORITY_DOT: Record<InterventionPriority, string> = {
  critical: "bg-state-failed",
  high:     "bg-state-critical",
  medium:   "bg-state-stressed",
  low:      "bg-state-normal",
};

interface AlertFeedProps {
  className?: string;
}

export function AlertFeed({ className }: AlertFeedProps) {
  const { alertQueue, isSimulating } = useCascadeStore();

  // Show live alerts during simulation, seed alerts when idle
  const alerts = alertQueue.length > 0 ? alertQueue : SEED_ALERTS;

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-center justify-between mb-3">
        <p className="section-title flex items-center gap-1.5">
          <span>🚨</span> What&apos;s Happening Right Now
        </p>
        <div className="flex items-center gap-2">

          {isSimulating && (
            <span className="flex items-center gap-1 text-[10px] font-semibold text-accent-cyan animate-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan" />
              LIVE
            </span>
          )}
          <span className="text-[10px] text-text-muted">
            {alerts.length} updates
          </span>
        </div>
      </div>


      <div className="space-y-2 overflow-y-auto max-h-96">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <BellOff className="h-8 w-8 text-text-muted mb-2" />
            <p className="text-sm text-text-muted">No active alerts</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const Icon = PRIORITY_ICONS[alert.priority];
            return (
              <AlertFeedItem key={alert.id} alert={alert} Icon={Icon} />
            );
          })
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Single alert item — animates in when injected during simulation
// ---------------------------------------------------------------

function AlertFeedItem({
  alert,
  Icon,
}: {
  alert: AlertItem;
  Icon: React.ElementType;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-border-dim bg-bg-surface p-3 hover:border-border-dim/70 transition-all duration-300 animate-fade-in">
      {/* Priority dot */}
      <div className="flex flex-col items-center gap-1 pt-0.5">
        <span className={cn("h-2 w-2 rounded-full flex-shrink-0", PRIORITY_DOT[alert.priority])} />
        <div className="w-px flex-1 bg-border-dim" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5">
            <Icon className={cn("h-3 w-3 flex-shrink-0", priorityToColor(alert.priority))} />
            <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              {domainLabel(alert.domain)}
            </span>
          </div>
          <span className="text-[10px] text-text-muted flex-shrink-0">
            {formatTime(alert.timestamp)}
          </span>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">{alert.message}</p>
      </div>
    </div>
  );
}
