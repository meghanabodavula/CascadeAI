import type { Metadata } from "next";
import "./globals.css";

// ==============================================================
// Root Layout — wraps the entire application
// ==============================================================

export const metadata: Metadata = {
  title: {
    template: "%s | CascadeAI",
    default: "CascadeAI — Urban Consequence Simulation Platform",
  },
  description:
    "AI-powered urban consequence simulation platform for governments and emergency agencies. Understand how disasters create cascading effects across an entire city.",
  keywords: [
    "disaster simulation",
    "cascade effects",
    "urban resilience",
    "emergency management",
    "flood simulation",
    "AI recommendations",
  ],
  authors: [{ name: "CascadeAI" }],
  openGraph: {
    title: "CascadeAI — Urban Consequence Simulation",
    description: "Simulate how disasters cascade through city systems. Powered by AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-bg-base text-text-primary antialiased">
        {/*
          TODO: Add providers here as features are implemented:
          - <QueryClientProvider> (TanStack Query) — Phase 2
          - <RealtimeProvider> (Supabase Realtime) — Phase 2
        */}
        {children}
      </body>
    </html>
  );
}
