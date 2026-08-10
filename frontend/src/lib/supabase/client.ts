import { createBrowserClient } from "@supabase/ssr";

// ==============================================================
// Supabase Browser Client
// Use this in Client Components ("use client")
// ==============================================================

// TODO: Replace placeholder env vars with actual Supabase project credentials
// from Supabase Dashboard > Project Settings > API

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
