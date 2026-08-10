import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CascadeNodeState, InterventionPriority, Domain } from "@/types";

// ==============================================================
// Utility Functions
// ==============================================================

/** Merge Tailwind class names safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Map a cascade node state to its Tailwind color class */
export function stateToColor(state: CascadeNodeState): string {
  const map: Record<CascadeNodeState, string> = {
    normal:   "text-state-normal",
    stressed: "text-state-stressed",
    critical: "text-state-critical",
    failed:   "text-state-failed",
  };
  return map[state] ?? "text-text-secondary";
}

/** Map state to background color class */
export function stateToBg(state: CascadeNodeState): string {
  const map: Record<CascadeNodeState, string> = {
    normal:   "bg-state-normal/10 border-state-normal/30",
    stressed: "bg-state-stressed/10 border-state-stressed/30",
    critical: "bg-state-critical/10 border-state-critical/30",
    failed:   "bg-state-failed/10 border-state-failed/30",
  };
  return map[state] ?? "bg-bg-elevated border-border-dim";
}

/** Map a priority to its Tailwind color */
export function priorityToColor(priority: InterventionPriority): string {
  const map: Record<InterventionPriority, string> = {
    critical: "text-state-failed",
    high:     "text-state-critical",
    medium:   "text-state-stressed",
    low:      "text-state-normal",
  };
  return map[priority] ?? "text-text-secondary";
}

/** Map a domain to its display label */
export function domainLabel(domain: Domain): string {
  const map: Record<Domain, string> = {
    transport:  "Roads",
    health:     "Hospitals",
    utilities:  "Electricity & Water",
    shelter:    "Safe Shelters",
    food:       "Food Supply",
    emergency:  "Emergency Teams",
    comms:      "Mobile & Internet",
  };
  return map[domain] ?? domain;
}


/** Format a UTC ISO string to a locale-friendly time */
export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Format elapsed time as "T+Xh Ym" */
export function formatElapsed(startedAt: string): string {
  const ms = Date.now() - new Date(startedAt).getTime();
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `T+${minutes}m`;
  return `T+${hours}h ${minutes}m`;
}

/** Format a float 0–1 as a percentage string */
export function pct(value: number): string {
  return `${Math.round(value * 100)}%`;
}
