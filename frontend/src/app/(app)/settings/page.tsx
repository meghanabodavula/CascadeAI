"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Settings, Shield, Key, Bell, Database, User, LogOut } from "lucide-react";
import { Button, Card, CardHeader, CardTitle, CardContent, Separator } from "@/components/ui";
import { useAuthStore } from "@/store/auth.store";

// ==============================================================
// Settings & User Profile Page
// Configures tenant policy and displays user profile auth data
// ==============================================================

export default function SettingsPage() {
  const router = useRouter();
  const { user, signOut, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <div className="space-y-6 animate-fade-in text-white font-sans">
      
      {/* ---- Page Header ---- */}
      <div className="border-b border-white/[0.08] pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-none flex items-center gap-3">
            <Settings className="h-8 w-8 text-sky-400" /> Command Settings
          </h1>
          <p className="text-[15px] text-slate-400 mt-1.5">
            Configure tenant security parameters, review authorization roles, and manage credentials.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Profile Card & Navigation (4 cols) */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-start">
          
          {/* User Profile Info Card */}
          <Card className="bg-gray-900/75 border border-white/[0.08] rounded-3xl p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center flex-shrink-0">
                <User className="h-6 w-6 text-sky-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-white truncate">User Session Profile</h2>
                <span className="px-2 py-0.5 rounded-full border text-[10px] font-extrabold bg-sky-500/15 border-sky-400/30 text-sky-400 uppercase tracking-wider mt-1 inline-block">
                  {user?.role || "Viewer"}
                </span>
              </div>
            </div>
            
            <Separator className="bg-white/[0.08]" />

            <div className="space-y-2.5 text-xs text-slate-300">
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Email Address</span>
                <span className="text-sm font-semibold font-mono text-white block mt-0.5">{user?.email || "viewer@cascadeai.app"}</span>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Role Permissions</span>
                <p className="text-[11px] text-slate-400 leading-normal mt-0.5">
                  {user?.role === "Admin" ? "Full access to configure systems, view analytics, and trigger/reset flood consequence simulations." :
                   user?.role === "Operator" ? "Access to execute emergency recommendations and track consequence flows." :
                   "Read-only viewport. Cannot trigger simulation runs or execute recommendations."}
                </p>
              </div>
            </div>

            <Separator className="bg-white/[0.08]" />

            <Button
              variant="danger"
              className="w-full justify-center gap-2 rounded-xl h-10 font-bold bg-red-600/90 border border-red-500/30 text-white shadow-[0_0_12px_rgba(239,68,68,0.2)] hover:bg-red-700"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" /> Sign Out Session
            </Button>
          </Card>

          {/* Navigation Pill links */}
          <div className="space-y-1.5">
            <Button variant="secondary" className="w-full justify-start gap-3 text-left rounded-2xl h-10 font-bold bg-white/5 border border-white/[0.08] text-white">
              <Shield className="h-4 w-4 text-sky-400" />
              General Security Policy
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-left rounded-2xl h-10 font-bold text-slate-400 hover:text-white hover:bg-white/5">
              <Key className="h-4 w-4" />
              API Credentials
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-left rounded-2xl h-10 font-bold text-slate-400 hover:text-white hover:bg-white/5">
              <Bell className="h-4 w-4" />
              Notification Triggers
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-left rounded-2xl h-10 font-bold text-slate-400 hover:text-white hover:bg-white/5">
              <Database className="h-4 w-4" />
              Data Integrations
            </Button>
          </div>

        </div>

        {/* Configurations forms (8 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-start">
          <Card className="bg-gray-900/75 border border-white/[0.08] rounded-3xl p-6 shadow-xl space-y-5">
            <div className="border-b border-white/[0.08] pb-3">
              <CardTitle className="flex items-center gap-2 text-[20px] font-extrabold text-white">
                <Shield className="h-5 w-5 text-sky-400" />
                Emergency Operations Policy
              </CardTitle>
            </div>
            
            <CardContent className="p-0 space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Default City Tenant Area
                </label>
                <input
                  type="text"
                  defaultValue="Vijayawada Metropolitan"
                  disabled
                  className="w-full h-10 rounded-xl border border-white/[0.08] bg-slate-950/40 px-3 py-2 text-xs font-bold text-slate-400 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  AI Consequence Engine Model
                </label>
                <select className="w-full h-10 rounded-xl border border-white/[0.08] bg-slate-950/70 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-sky-400/50">
                  <option value="gemini-flash">Gemini 1.5 Flash (Operational - Default)</option>
                  <option value="gemini-pro">Gemini 1.5 Pro (Deep Consequence Reasoning)</option>
                </select>
              </div>

              <Separator className="bg-white/[0.08]" />

              <div className="flex justify-end">
                <Button variant="primary" className="rounded-xl h-10 font-bold bg-gradient-to-r from-sky-500 to-blue-600 shadow-[0_0_15px_rgba(56,189,248,0.25)]">
                  Save Operations Policy
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
