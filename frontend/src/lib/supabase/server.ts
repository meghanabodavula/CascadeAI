import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// ==============================================================
// Supabase Server Client
// Use this in Server Components, Route Handlers, and Middleware
// ==============================================================

// TODO: Replace placeholder env vars with actual Supabase project credentials

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
  cookiesToSet: {
    name: string;
    value: string;
    options?: Parameters<typeof cookieStore.set>[2];
  }[]
) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method is called from a Server Component.
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
      },
    }
  );
}
