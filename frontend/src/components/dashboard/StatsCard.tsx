import { cn, stateToColor, stateToBg, domainLabel, pct } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { Domain, CascadeNodeState } from "@/types";

// ==============================================================
// StatsCard — Generic metric card for dashboard KPI grid
// Light Theme (Apple / Notion)
// ==============================================================

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  domain?: Domain;
  state?: CascadeNodeState;
  affectedCount?: number;
  capacityUsage?: number;
  trend?: "up" | "down" | "stable";
  icon?: React.ElementType;
  className?: string;
  onClick?: () => void;
}

const TREND_COLORS = {
  up:     "text-red-600",
  down:   "text-emerald-600",
  stable: "text-slate-500",
};

export function StatsCard({
  title,
  value,
  subtitle,
  domain,
  state = "normal",
  affectedCount,
  capacityUsage,
  trend,
  icon: Icon,
  className,
  onClick,
}: StatsCardProps) {
  const isInteractive = !!onClick;

  return (
    <div
      onClick={onClick}
      className={cn(
        "card p-4 flex flex-col gap-3 transition-all duration-200",
        isInteractive && "cursor-pointer hover:border-accent-cyan/40 hover:shadow-subtle",
        className
      )}
    >
      {/* ---- Header row ---- */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {Icon && (
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg border",
                domain ? stateToBg(state) : "bg-slate-100 border-slate-200"
              )}
            >
              <Icon className={cn("h-4 w-4", domain ? stateToColor(state) : "text-slate-600")} />
            </div>
          )}
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            {domain ? domainLabel(domain) : title}
          </span>
        </div>

        {/* State badge */}
        {domain && state && (
          <span
            className={cn(
              "state-badge capitalize text-[11px]",
              stateToBg(state),
              stateToColor(state)
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", {
              "bg-emerald-600": state === "normal",
              "bg-yellow-600":  state === "stressed",
              "bg-orange-600":  state === "critical",
              "bg-red-600":     state === "failed",
            })} />
            {state}
          </span>
        )}

        {/* Trend indicator (when no domain) */}
        {!domain && trend && (
          <span className={cn("flex items-center gap-1 text-xs font-semibold", TREND_COLORS[trend])}>
            {trend === "up"     && <TrendingUp className="h-3.5 w-3.5" />}
            {trend === "down"   && <TrendingDown className="h-3.5 w-3.5" />}
            {trend === "stable" && <Minus className="h-3.5 w-3.5" />}
          </span>
        )}
      </div>

      {/* ---- Primary value ---- */}
      <div>
        <span className="metric-value text-slate-900">{value}</span>
        {subtitle && (
          <p className="mt-0.5 text-xs text-slate-500 font-medium">{subtitle}</p>
        )}
        {domain && affectedCount !== undefined && (
          <p className="mt-0.5 text-xs text-slate-500 font-medium">
            {affectedCount} place{affectedCount !== 1 ? "s" : ""} affected
          </p>
        )}
      </div>

      {/* ---- Capacity usage bar ---- */}
      {capacityUsage !== undefined && (
        <div className="space-y-1 pt-1">
          <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
            <span>Capacity</span>
            <span className="font-mono">{pct(capacityUsage)}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 border border-slate-200/60 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700",
                capacityUsage > 0.85 ? "bg-red-600" :
                capacityUsage > 0.65 ? "bg-orange-600" :
                capacityUsage > 0.4  ? "bg-amber-600" :
                "bg-emerald-600"
              )}
              style={{ width: pct(capacityUsage) }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
