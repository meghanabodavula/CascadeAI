"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ShieldAlert,
  Map,
  FileText,
  Activity,
  User,
  BarChart2,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCascadeStore } from "@/store/cascade.store";
import { useAuthStore } from "@/store/auth.store";

// ==============================================================
// Sidebar — Premium Compact Vertical Command Center Navigation (230px)
// Top: Logo + Navigation Links (Home, Control Room, Live Map, Reports, Analytics, AI Assistant)
// Bottom: Emergency Active Status + Profile Pill
// ==============================================================

const NAV_ITEMS = [
  { href: "/",           label: "Home",         icon: Home },
  { href: "/dashboard",  label: "Control Room", icon: ShieldAlert },
  { href: "/map",        label: "Live Map",     icon: Map },
  { href: "/reports",    label: "Reports",      icon: FileText },
  { href: "/analytics",  label: "Analytics",    icon: BarChart2 },
  { href: "/assistant",  label: "AI Assistant", icon: MessageSquare },
];

export function Sidebar() {
  const pathname = usePathname();
  const { simulationStep, scenarioData } = useCascadeStore();
  const { user, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const isNormal = !scenarioData || scenarioData.hazard === "Monitoring State" || scenarioData.risk_level === "Normal";

  const statusText =
    isNormal ? "Situation Normal" :
    simulationStep === 0 ? "Situation Normal" :
    simulationStep <= 2 ? "Monitoring Surge" :
    simulationStep <= 4 ? "High Risk Incident" :
    "Emergency Active";

  const statusDotColor =
    isNormal ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" :
    simulationStep === 0 ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" :
    simulationStep <= 2 ? "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]" :
    "bg-red-500 shadow-[0_0_14px_rgba(239,68,68,0.9)]";

  return (
    <aside className="flex h-screen w-[230px] flex-col justify-between border-r border-white/[0.08] bg-[#030712]/90 backdrop-blur-[24px] p-4 flex-shrink-0 z-40 transition-all font-sans">
      
      {/* ---- TOP SECTION: Logo + Main Navigation ---- */}
      <div className="space-y-6">
        {/* CascadeAI Brand Logo */}
        <Link href="/" className="flex items-center gap-3 px-2 py-1 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-500/15 border border-sky-400/30 shadow-[0_0_15px_rgba(56,189,248,0.25)] group-hover:scale-105 transition-transform">
            <Activity className="h-5 w-5 text-sky-400" />
          </div>
          <div>
            <span className="text-base font-extrabold text-white tracking-tight">
              CascadeAI
            </span>
            <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider leading-none mt-0.5">
              Command Center
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 px-3 mb-2">
            Navigation
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-[0_0_20px_rgba(56,189,248,0.3)] scale-[1.02]"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* ---- BOTTOM SECTION: Emergency Active Status & Profile ---- */}
      <div className="space-y-3 pt-4 border-t border-white/[0.08]">
        {/* Emergency Active Status Pill */}
        <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-slate-900/70 p-3 backdrop-blur-md">
          <span className={cn("h-2.5 w-2.5 rounded-full animate-pulse flex-shrink-0", statusDotColor)} />
          <div className="flex-1 min-w-0">
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 block">Status</span>
            <span className="text-xs font-bold text-slate-100 truncate block">{statusText}</span>
          </div>
        </div>

        {/* Profile Card */}
        <Link href="/settings">
          <div className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 bg-slate-900/70 border border-white/[0.08] hover:border-sky-400/40 hover:bg-white/10 transition-all cursor-pointer">
            <div className="h-7 w-7 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center flex-shrink-0">
              <User className="h-4 w-4 text-sky-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.role || "Viewer"}</p>
              <p className="text-[9px] text-slate-400 truncate">{user?.email || "viewer@cascadeai.app"}</p>
            </div>
          </div>
        </Link>
      </div>

    </aside>
  );
}
