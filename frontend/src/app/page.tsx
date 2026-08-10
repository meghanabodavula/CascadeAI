"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Activity, ArrowRight, CheckCircle2, Loader2, CloudRain, Waves, Navigation, Building2, Cpu, GitBranch, Sparkles, Play } from "lucide-react";
import { Button, Progress } from "@/components/ui";

const MapContainer = dynamic(
  () => import("@/components/map/MapContainer").then((m) => m.MapContainer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#060a12] rounded-[32px]">
        <p className="text-sm font-extrabold text-slate-400">Loading City Map Preview…</p>
      </div>
    ),
  }
);

interface LoadingStep {
  icon: React.ElementType;
  activeLabel: string;
  doneLabel: string;
}

const ANALYSIS_STEPS: LoadingStep[] = [
  { icon: CloudRain,   activeLabel: "Checking Weather...",            doneLabel: "Weather Analyzed" },
  { icon: Waves,       activeLabel: "Checking Rivers...",             doneLabel: "Rivers Analyzed" },
  { icon: Navigation,  activeLabel: "Checking Traffic...",            doneLabel: "Traffic Analyzed" },
  { icon: Building2,   activeLabel: "Checking Hospitals...",          doneLabel: "Hospitals Analyzed" },
  { icon: Cpu,         activeLabel: "Running AI Model...",            doneLabel: "AI Model Executed" },
  { icon: GitBranch,   activeLabel: "Predicting Cascading Effects...", doneLabel: "Cascading Effects Predicted" },
  { icon: Sparkles,    activeLabel: "Generating Response...",         doneLabel: "Response Generated" },
];

export default function LandingPage() {
  const router = useRouter();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let intervalTimer: NodeJS.Timeout;
    let finishTimer: NodeJS.Timeout;
    let redirectTimer: NodeJS.Timeout;

    if (isAnalyzing) {
      setCurrentStepIndex(0);
      setIsReady(false);
      intervalTimer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev < ANALYSIS_STEPS.length - 1) {
            return prev + 1;
          }
          clearInterval(intervalTimer);
          return prev;
        });
      }, 500);

      finishTimer = setTimeout(() => {
        setIsReady(true);
      }, 500 * ANALYSIS_STEPS.length);

      redirectTimer = setTimeout(() => {
        router.push("/dashboard");
      }, 500 * ANALYSIS_STEPS.length + 650);
    }

    return () => {
      clearInterval(intervalTimer);
      clearTimeout(finishTimer);
      clearTimeout(redirectTimer);
    };
  }, [isAnalyzing, router]);

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);
  };

  const progressPct = isReady
    ? 100
    : Math.round(((currentStepIndex + 1) / ANALYSIS_STEPS.length) * 95);

  return (
    <div className="min-h-screen bg-[#030712] text-white flex flex-col justify-between p-6 md:p-12 relative overflow-hidden font-sans">
      {/* Background Ambient Glow Orbs */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-[140px] pointer-events-none animate-glow-pulse" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[140px] pointer-events-none animate-glow-pulse" />

      {/* Top Header — Remove Top-Right CTA */}
      <header className="flex items-center justify-between max-w-6xl mx-auto w-full relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/15 border border-sky-400/30 shadow-[0_0_20px_rgba(56,189,248,0.25)]">
            <Activity className="h-5 w-5 text-sky-400" />
          </div>
          <span className="text-lg font-extrabold text-white tracking-tight">
            CascadeAI
          </span>
        </div>
      </header>

      {/* Main Vision Pro Cinematic Hero */}
      <main className="max-w-4xl mx-auto w-full text-center space-y-8 my-auto py-8 relative z-10">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
            Know What Happens Next{" "}
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-500 mt-2">
              Before It Becomes an Emergency
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
            Emergency decision intelligence for city officials to predict and prevent disaster spread.
          </p>
        </div>

        {/* Primary and Secondary CTA Row Directly Under Description */}
        <div className="flex flex-row items-center justify-center gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={handleStartAnalysis}
            className="gap-2.5 px-8 py-3.5 text-sm rounded-full font-extrabold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:scale-[1.02]"
          >
            Open Control Room
            <ArrowRight className="h-4.5 w-4.5" />
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={handleStartAnalysis}
            className="gap-2.5 px-8 py-3.5 text-sm rounded-full font-extrabold border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all"
          >
            <Play className="h-4 w-4 text-sky-400 fill-current" />
            Watch Simulation
          </Button>
        </div>

        {/* Live City Map Visual Element */}
        <div className="w-full h-80 md:h-88 rounded-[32px] overflow-hidden shadow-2xl border border-white/[0.08] relative max-w-2xl mx-auto bg-[#060a12]">
          <MapContainer height="h-full" />
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs font-semibold text-slate-500 max-w-6xl mx-auto w-full pt-6 border-t border-white/[0.08] relative z-10">
        CascadeAI Emergency Intelligence Command Center
      </footer>

      {/* Full-Screen Glass Loading Modal */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#030712]/85 backdrop-blur-[24px] p-6 animate-fade-in">
          <div className="relative w-full max-w-md bg-gray-900/90 border border-sky-400/30 rounded-[32px] p-8 shadow-[0_0_50px_rgba(56,189,248,0.2)] flex flex-col items-center text-center space-y-6 overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30">
              <Activity className="h-4 w-4 text-sky-400 animate-pulse" />
              <span className="text-xs font-bold text-sky-400">CascadeAI Intelligence Engine</span>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                Analyzing Current Situation
              </h2>
              <p className="text-xs font-semibold text-slate-400 mt-1">
                Gathering real-time sensor telemetry &amp; predictive modeling
              </p>
            </div>

            <div className="w-full space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-400">
                <span>Analysis Progress</span>
                <span className="text-sky-400">{progressPct}%</span>
              </div>
              <Progress value={progressPct} className="h-2.5" />
            </div>

            {/* Step-by-Step Live Checklist */}
            <div className="w-full space-y-2 text-left bg-slate-950/70 border border-white/[0.08] p-4 rounded-2xl max-h-60 overflow-y-auto">
              {ANALYSIS_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx < currentStepIndex || isReady;
                const isCurrent = idx === currentStepIndex && !isReady;

                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between text-xs py-1 transition-all duration-300 ${
                      isCompleted
                        ? "text-white font-semibold opacity-100"
                        : isCurrent
                        ? "text-sky-400 font-extrabold opacity-100"
                        : "text-slate-500 opacity-40"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 flex-shrink-0 text-sky-400" />
                      <span className="truncate">
                        {isCompleted
                          ? step.doneLabel
                          : step.activeLabel}
                      </span>
                    </div>

                    <div className="flex-shrink-0 ml-2">
                      {isCompleted ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span>Done</span>
                        </span>
                      ) : isCurrent ? (
                        <Loader2 className="h-4 w-4 text-sky-400 animate-spin" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-slate-800 block" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {isReady && (
              <div className="w-full bg-emerald-500/15 border border-emerald-500/30 p-3.5 rounded-2xl animate-fade-in flex flex-col items-center space-y-1">
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Prediction Ready
                </span>
                <span className="text-xs text-sky-400 font-bold animate-pulse">
                  Opening City Control Room...
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
