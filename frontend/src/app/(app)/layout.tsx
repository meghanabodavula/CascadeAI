"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { ToastContainer, useToastAutoDismiss } from "@/components/ui/Toast";

// ==============================================================
// App Layout — Command Center Shell with Compact Vertical Sidebar (230px)
// Top Navigation removed completely as per requirement #1.
// Main view fills width: calc(100vw - 230px) and height: 100vh.
// Main content area is scrollable (overflow-y-auto) to allow natural page flow.
// ==============================================================

export default function AppLayout({ children }: { children: React.ReactNode }) {
  useToastAutoDismiss();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#030712] text-white">
      {/* ---- Premium Compact Left Vertical Navigation (230px) ---- */}
      <Sidebar />

      {/* ---- Main Command Center View (Fills remaining screen) ---- */}
      <div className="flex-1 h-screen overflow-y-auto relative bg-[#060a12] scrollbar-thin scrollbar-thumb-white/10">
        {children}
      </div>

      {/* ---- Global Toast Notifications ---- */}
      <ToastContainer />
    </div>
  );
}
