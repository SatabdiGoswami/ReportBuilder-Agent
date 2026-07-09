import { NextResponse, type NextRequest } from "next/server";

import {
  AUTH_ROUTES,
  isAuthPage,
  isProtectedRoute,
} from "@/features/auth/utils/routes";
import { securityHeaders } from "@/lib/security/headers";
import { getRateLimitKey, rateLimit } from "@/lib/security/rate-limit";
import { createMiddlewareSupabaseClient } from "@/services/supabase/middleware";

function applySecurityHeaders(response: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    const limit = rateLimit(getRateLimitKey(ip, "api"), 120, 60_000);
    if (!limit.success) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Too many requests" }, { status: 429 }),
      );
    }
  }

  const { supabase, response } = createMiddlewareSupabaseClient(request);
  const secured = applySecurityHeaders(response);

  if (!supabase) {
    return secured;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtectedRoute(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = AUTH_ROUTES.login;
    loginUrl.searchParams.set("redirect", pathname);
    return applySecurityHeaders(NextResponse.redirect(loginUrl));
  }

  if (user && isAuthPage(pathname)) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = AUTH_ROUTES.dashboard;
    dashboardUrl.search = "";
    return applySecurityHeaders(NextResponse.redirect(dashboardUrl));
  }

  return secured;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
