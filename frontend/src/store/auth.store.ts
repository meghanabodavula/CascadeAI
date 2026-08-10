import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";

// ==============================================================
// Auth Store — Handles Supabase Auth State & User Roles
// Roles: Admin | Operator | Viewer
// ==============================================================

export interface UserProfile {
  email: string;
  role: "Admin" | "Operator" | "Viewer";
}

interface AuthStore {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  initialize: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  loading: true,

  initialize: () => {
    if (typeof window === "undefined") return;

    const supabase = createClient();

    // Listen to real Supabase auth state transitions
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const token = session.access_token;
        const email = session.user.email ?? "";

        // Attempt role retrieval from public profiles table
        let role: "Admin" | "Operator" | "Viewer" = "Viewer";
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .single();

          if (profile?.role) {
            const roleStr = profile.role.toLowerCase();
            if (roleStr === "admin") role = "Admin";
            else if (roleStr === "operator") role = "Operator";
            else role = "Viewer";
          } else {
            // Dynamic fallback based on email address checks
            if (email.toLowerCase().includes("admin")) role = "Admin";
            else if (email.toLowerCase().includes("operator")) role = "Operator";
          }
        } catch {
          // Fallback if network or profiles table query fails
          if (email.toLowerCase().includes("admin")) role = "Admin";
          else if (email.toLowerCase().includes("operator")) role = "Operator";
        }

        const user: UserProfile = { email, role };

        localStorage.setItem("cascade_user", JSON.stringify(user));
        localStorage.setItem("cascade_token", token);
        document.cookie = `cascade_session=${token}; path=/; max-age=86400; SameSite=Lax`;

        set({ user, token, loading: false });
      } else {
        localStorage.removeItem("cascade_user");
        localStorage.removeItem("cascade_token");
        document.cookie = "cascade_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        set({ user: null, token: null, loading: false });
      }
    });
  },

  signIn: async (email, password) => {
    set({ loading: true });
    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      set({ loading: false });
      throw new Error(error.message);
    }

    if (!data.session) {
      set({ loading: false });
      throw new Error("Failed to initialize authenticated session.");
    }
  },

  signOut: async () => {
    set({ loading: true });
    const supabase = createClient();
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Signout error:", err);
    }
  }
}));
