"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Mail, Key, User, Activity, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui";
import { useAuthStore } from "@/store/auth.store";

// ==============================================================
// Login Page — Premium Auth Gateway with Role Selector
// Roles: Admin | Operator | Viewer
// ==============================================================

export default function LoginPage() {
  const router = useRouter();
  const { signIn, initialize, user } = useAuthStore();
  
  const [email, setEmail] = useState("admin@cascadeai.app");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Admin" | "Operator" | "Viewer">("Admin");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    const hasSession = user || (typeof window !== "undefined" && (localStorage.getItem("cascade_user") || localStorage.getItem("cascade_token") || document.cookie.includes("cascade_session=")));
    if (hasSession) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      await signIn(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Sign in failed:", err);
      setErrorMsg(err.message || "Invalid credentials or verification error.");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelect = (selectedRole: "Admin" | "Operator" | "Viewer") => {
    setRole(selectedRole);
    // Autofill email matches for demonstration convenience
    setEmail(`${selectedRole.toLowerCase()}@cascadeai.app`);
  };

  return (
    <div className="w-full min-h-screen bg-[#020617] flex items-center justify-center p-4 font-sans relative overflow-hidden">
      
      {/* Dynamic Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Glassmorphic Card Container */}
      <div className="w-full max-w-[420px] rounded-[32px] bg-slate-900/60 backdrop-blur-[24px] border border-white/[0.08] p-8 shadow-2xl space-y-6 relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 border border-sky-400/30 shadow-[0_0_20px_rgba(56,189,248,0.25)]">
            <Activity className="h-6 w-6 text-sky-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Welcome to CascadeAI</h1>
            <p className="text-xs text-slate-400 mt-1 font-medium">Urban Consequence Command Center Gateway</p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs font-semibold text-red-400 flex items-center gap-2 animate-fade-in">
            <AlertCircle className="h-4.5 w-4.5 text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Email input field */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-1">
              Command Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-950/70 border border-white/[0.08] text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/50 transition-all font-mono"
                placeholder="Enter email address"
              />
            </div>
          </div>

          {/* Password (for real secure key authentication validation) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-1">
              Secure Key
            </label>
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-950/70 border border-white/[0.08] text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/50 transition-all font-mono"
                placeholder="Enter password"
              />
            </div>
          </div>

          {/* Role helper selection pills */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-1 block">
              Authorization Preset
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["Admin", "Operator", "Viewer"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSelect(r)}
                  className={`py-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all border ${
                    role === r
                      ? "bg-sky-500/15 border-sky-400/50 text-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.2)]"
                      : "bg-slate-950/40 border-white/[0.06] text-slate-400 hover:text-white"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Sign In Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full rounded-xl font-bold bg-gradient-to-r from-sky-500 to-blue-600 shadow-[0_0_15px_rgba(56,189,248,0.25)] h-11"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <span className="flex items-center gap-1.5 justify-center">
                Initialize Session <Sparkles className="h-3.5 w-3.5" />
              </span>
            )}
          </Button>

        </form>

        <div className="border-t border-white/[0.05] pt-4 text-center">
          <p className="text-[10px] font-semibold text-slate-500 flex items-center justify-center gap-1">
            <Shield className="h-3.5 w-3.5 text-sky-400/60" /> Authenticated via Supabase Identity Service
          </p>
        </div>

      </div>
    </div>
  );
}
