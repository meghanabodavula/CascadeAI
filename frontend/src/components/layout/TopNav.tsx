"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCascadeStore } from "@/store/cascade.store";

// ==============================================================
// TopNav — Fixed Navigation Bar Layout
// LEFT: Logo + Navigation Links (Home, Control Room, Live Map, Reports)
// FAR RIGHT: Emergency Status Pill + Profile
// ==============================================================

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Control Room" },
  { href: "/map", label: "Live Map" },
  { href: "/reports", label: "Reports" },
];

export function TopNav() {
  const pathname = usePathname();
  const { simulationStep } = useCascadeStore();

  const statusText =
    simulationStep === 0 ? "Situation Normal" :
    simulationStep <= 2 ? "Monitoring River Surge" :
    simulationStep <= 4 ? "High Risk Incident" :
    "Emergency Active";

  const statusDotColor =
    simulationStep === 0 ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" :
    simulationStep <= 2 ? "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]" :
    "bg-red-500 shadow-[0_0_16px_rgba(239,68,68,0.9)]";

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#030712]/90 backdrop-blur-[24px] px-6 transition-all">
      
      {/* ---- LEFT SIDE: Brand Logo + Navigation Links ---- */}
      <div className="flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/30 shadow-[0_0_15px_rgba(56,189,248,0.2)] group-hover:scale-105 transition-transform">
            <Activity className="h-4 w-4 text-sky-400" />
          </div>
          <span className="text-base font-extrabold text-white tracking-tight font-sans">
            CascadeAI
          </span>
        </Link>

        {/* Navigation links directly next to logo */}
        <nav className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-slate-900/60 p-1 backdrop-blur-xl shadow-lg">
          {NAV_LINKS.map((link) => {
            const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200",
                  isActive
                    ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-[0_0_15px_rgba(56,189,248,0.35)] scale-[1.02]"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* ---- FAR RIGHT SIDE: Status Pill & Profile ---- */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Status Pill */}
        <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-slate-900/60 px-3.5 py-1.5 backdrop-blur-md">
          <span className={cn("h-2 w-2 rounded-full animate-pulse", statusDotColor)} />
          <span className="text-xs font-bold text-slate-200">
            {statusText}
          </span>
        </div>

        {/* Profile Pill */}
        <Link href="/settings">
          <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-slate-900/60 px-3.5 py-1.5 hover:border-sky-400/40 hover:bg-white/10 transition-all cursor-pointer">
            <User className="h-3.5 w-3.5 text-sky-400" />
            <span className="text-xs font-bold text-white">Profile</span>
          </div>
        </Link>
      </div>

    </header>
  );
}
