"use client";

import { Check, X, ShieldAlert, Zap } from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";
import { useCascadeStore, getAIRecommendationsForStep } from "@/store/cascade.store";

// ==============================================================
// Action Items Page — iPad Emergency Decision Support
// Rules: Max 3 cards | 1 primary action | 5-second decision focus
// ==============================================================

export default function InterventionsPage() {
  const { simulationStep, pushToast } = useCascadeStore();
  const recommendations = getAIRecommendationsForStep(simulationStep);

  const PRIORITY_BORDER: Record<string, string> = {
    critical: "border-l-red-600",
    high:     "border-l-orange-600",
    medium:   "border-l-amber-600",
    low:      "border-l-emerald-600",
  };

  const handleApproveAll = () => {
    pushToast(`All ${recommendations.length} Action Items Approved & Deployed`, "success");
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto py-2">

      {/* ---- Header & Single Primary Action ---- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Action Items
          </h1>
          <p className="text-base text-slate-500 font-medium mt-1">
            Approve or deploy AI-recommended mitigation actions to stop disaster spread.
          </p>
        </div>

        {/* ONE PRIMARY ACTION */}
        <Button
          variant="primary"
          size="md"
          className="gap-2 rounded-xl font-bold shadow-sm"
          disabled={recommendations.length === 0}
          onClick={handleApproveAll}
        >
          <Zap className="h-4 w-4" />
          Approve All Actions
        </Button>
      </div>

      {/* ---- Action Cards (Spacious iPad cards) ---- */}
      <div className="space-y-4">
        {recommendations.slice(0, 3).map((iv) => (
          <Card key={iv.id} hover className={`p-6 bg-white rounded-3xl shadow-card border-l-4 ${PRIORITY_BORDER[iv.priority] || "border-l-slate-300"}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="priority" priority={iv.priority}>{iv.priority}</Badge>
                  <Badge variant="domain">{iv.domain}</Badge>
                  <span className="text-xs font-mono text-sky-700 font-bold">{iv.effectiveness}% confidence</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {iv.action_title}
                </h3>
                <p className="text-sm text-slate-600 font-medium leading-relaxed">
                  <span className="font-bold text-slate-900">Expected Impact:</span> {iv.expected_impact}
                </p>
                <p className="text-xs text-slate-500 italic leading-relaxed">
                  <span className="font-bold not-italic">Rationale:</span> {iv.rationale}
                </p>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 font-bold rounded-xl"
                  onClick={() => pushToast(`Action Rejected: ${iv.action_title}`, "error")}
                >
                  <X className="h-4 w-4" />
                  Reject
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="gap-2 px-5 py-2 rounded-xl font-bold"
                  onClick={() => pushToast(`Action Approved & Deployed: ${iv.action_title}`, "success")}
                >
                  <Check className="h-4 w-4" />
                  Approve
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {recommendations.length === 0 && (
          <Card className="flex flex-col items-center justify-center p-12 text-center text-slate-400 bg-white rounded-3xl shadow-card">
            <ShieldAlert className="h-10 w-10 text-slate-300 mb-3" />
            <p className="text-base font-bold text-slate-700">No active recommendations for this step.</p>
            <p className="text-xs text-slate-500 mt-1 font-medium">Click Check What Happens Next to generate action items.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
