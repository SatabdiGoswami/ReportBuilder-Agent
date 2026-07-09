import * as Sentry from "@sentry/nextjs";

import { hasSentryConfig } from "@/lib/config/env";

if (hasSentryConfig()) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
    environment: process.env.NODE_ENV,
  });
}

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && hasSentryConfig()) {
    await import("../sentry.server.config");
  }
  if (process.env.NEXT_RUNTIME === "edge" && hasSentryConfig()) {
    await import("../sentry.edge.config");
  }
}

export const onRequestError = hasSentryConfig()
  ? Sentry.captureRequestError
  : undefined;
