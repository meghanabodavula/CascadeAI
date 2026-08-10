import type { Metadata } from "next";
import { GitBranch, AlertTriangle, ArrowRight, Zap } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from "@/components/ui";

// ==============================================================
// Cascade Tree Explorer Page
// ==============================================================

export const metadata: Metadata = { title: "Cascade Tree" };

export default function CascadeTreePage() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">How Problems Spread</h1>
          <p className="text-sm text-text-muted mt-0.5">
            Watch how a disaster in one place affects other parts of the city.
          </p>
        </div>
      </div>

      {/* ---- Interactive Tree Placeholder ---- */}
      <Card className="min-h-[450px] flex flex-col justify-center items-center text-center p-6 relative overflow-hidden">
        {/* Background Grid Pattern */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(6,182,212,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(6,182,212,0.04) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />

        {/* Tree content mockup */}
        <div className="relative space-y-8 max-w-lg z-10">
          <GitBranch className="h-10 w-10 text-accent-cyan mx-auto animate-pulse" />
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-text-secondary">Chain of Events</h2>
            <p className="text-xs text-text-muted max-w-sm mx-auto">
              This panel shows the step-by-step chain of events starting from the initial trigger.
            </p>
          </div>

          {/* Visual mock nodes path */}
          <div className="flex flex-col gap-4 items-center mt-6">
            <div className="flex items-center gap-2 p-2.5 rounded-lg border border-state-failed/30 bg-state-failed/5 text-xs text-state-failed font-medium">
              <AlertTriangle className="h-3.5 w-3.5" />
              River Water Overflowing (Root Cause)
            </div>
            <ArrowRight className="h-4 w-4 text-text-muted rotate-90" />
            <div className="flex items-center gap-2 p-2.5 rounded-lg border border-state-critical/30 bg-state-critical/5 text-xs text-state-critical font-medium">
              <AlertTriangle className="h-3.5 w-3.5" />
              Main Road Closed (After 30 mins)
            </div>
            <ArrowRight className="h-4 w-4 text-text-muted rotate-90" />
            <div className="flex items-center gap-2 p-2.5 rounded-lg border border-state-stressed/30 bg-state-stressed/5 text-xs text-state-stressed font-medium">

              <Zap className="h-3.5 w-3.5" />
              Ambulance Delay Risk & Hospital Load Increase (T+1.5h)
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
