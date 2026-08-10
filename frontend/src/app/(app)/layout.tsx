"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { ToastContainer, useToastAutoDismiss } from "@/components/ui/Toast";
import { useAuthStore } from "@/store/auth.store";
import { Loader2 } from "lucide-react";

// ==============================================================
// App Layout — Command Center Shell with Client Route Guards
// Protects all (app) routes (/dashboard, /map, /reports, /analytics)
// ==============================================================

export default function AppLayout({ children }: { children: React.ReactNode }) {
  useToastAutoDismiss();
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, initialize } = useAuthStore();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasLocalUser = localStorage.getItem("cascade_user") || localStorage.getItem("cascade_token");
    const hasSessionCookie = document.cookie.includes("cascade_session=");

    if (!loading) {
      if (!user && !hasLocalUser && !hasSessionCookie) {
        router.replace("/login");
      } else {
        setCheckingAuth(false);
      }
    } else {
      if (hasLocalUser || hasSessionCookie) {
        setCheckingAuth(false);
      }
    }
  }, [user, loading, router, pathname]);

  // Show a clean loader while verifying auth credentials on fresh entry
  if (checkingAuth && !user) {
    const hasLocal = typeof window !== "undefined" && (localStorage.getItem("cascade_user") || localStorage.getItem("cascade_token") || document.cookie.includes("cascade_session="));
    if (!hasLocal) {
      return (
        <div className="flex h-screen w-screen items-center justify-center bg-[#030712] text-white">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Authenticating Session...</span>
          </div>
        </div>
      );
    }
  }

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

