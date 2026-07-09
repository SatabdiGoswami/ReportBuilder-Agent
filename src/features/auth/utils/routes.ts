export const AUTH_ROUTES = {
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  callback: "/auth/callback",
  dashboard: "/dashboard",
} as const;

export const PROTECTED_ROUTES = [
  "/dashboard",
  "/upload",
  "/processing",
  "/report-preview",
  "/reports",
  "/history",
  "/settings",
  "/generate-report",
  "/clients",
  "/templates",
  "/analytics",
  "/support",
  "/billing",
  "/chat",
  "/team",
] as const;

export const AUTH_PAGES = [
  "/login",
  "/signup",
  "/forgot-password",
] as const;

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.includes(pathname as (typeof AUTH_PAGES)[number]);
}
