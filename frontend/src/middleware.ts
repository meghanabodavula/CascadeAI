import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ==============================================================
// Next.js Middleware — Session Guards for Protected Routes
// Protects: /dashboard, /map, /reports, /analytics
// ==============================================================

export function middleware(request: NextRequest) {
  const session = request.cookies.get("cascade_session")?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/map") ||
    pathname.startsWith("/reports") ||
    pathname.startsWith("/analytics");

  const isLoginRoute = pathname.startsWith("/login");

  // Redirect to login if accessing protected route without session
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect to dashboard if logged-in user hits login page
  if (isLoginRoute && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/map/:path*",
    "/reports/:path*",
    "/analytics/:path*",
    "/login",
  ],
};
