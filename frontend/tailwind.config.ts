import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ============================================================
      // CASCADEAI DESIGN SYSTEM — Vision Pro Glassmorphism Dark Theme
      // ============================================================
      colors: {
        // Deep Navy Backgrounds
        "bg-base":     "#020617", // Slate 950
        "bg-surface":  "rgba(15, 23, 42, 0.75)", // Frosted Slate 900
        "bg-elevated": "rgba(30, 41, 59, 0.6)",  // Frosted Slate 800
        "border-dim":  "rgba(255, 255, 255, 0.1)", // Glass Border

        // Vision Pro Sky Blue Accent
        "accent-cyan":  "#38bdf8", // Sky 400
        "accent-amber": "#f59e0b", // Amber 500

        // Cascade Node States (Status colors only)
        "state-normal":   "#22c55e", // Green 500
        "state-stressed": "#eab308", // Yellow 500
        "state-critical": "#f97316", // Orange 500
        "state-failed":   "#ef4444", // Red 500

        // Typography (Crisp light contrast)
        "text-primary":   "#f8fafc", // Slate 50
        "text-secondary": "#cbd5e1", // Slate 300
        "text-muted":     "#94a3b8", // Slate 400
      },

      // ============================================================
      // Typography
      // ============================================================
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },

      // ============================================================
      // Animations & Keyframes
      // ============================================================
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        "glow-pulse": {
          "0%, 100%": { opacity: "0.8", filter: "blur(20px)" },
          "50%": { opacity: "0.4", filter: "blur(30px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in":    "fade-in 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        "pulse-slow": "pulse-slow 2.5s ease-in-out infinite",
        "glow-pulse": "glow-pulse 4s ease-in-out infinite",
        shimmer:      "shimmer 2s linear infinite",
      },

      // ============================================================
      // Glassmorphism Box Shadows & Glows
      // ============================================================
      boxShadow: {
        "glow-cyan":  "0 0 30px rgba(56, 189, 248, 0.25)",
        "glow-amber": "0 0 30px rgba(245, 158, 11, 0.25)",
        "glow-red":   "0 0 30px rgba(239, 68, 68, 0.25)",
        "glow-glass": "0 16px 40px -8px rgba(0, 0, 0, 0.6)",
        subtle:       "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
    },
  },
  plugins: [],
};

export default config;
