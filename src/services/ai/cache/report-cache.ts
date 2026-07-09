import { createHash } from "crypto";

import type { AIReportInput, AIReportOutput } from "../types";

const cache = new Map<string, { report: AIReportOutput; createdAt: number }>();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export function hashReportInput(input: AIReportInput): string {
  const payload = JSON.stringify({
    reportType: input.reportType,
    clientName: input.clientName,
    reportPeriod: input.reportPeriod,
    tone: input.tone,
    metrics: input.metrics,
    insights: input.insights,
  });

  return createHash("sha256").update(payload).digest("hex");
}

export function getCachedReport(hash: string): AIReportOutput | null {
  const entry = cache.get(hash);
  if (!entry) return null;

  if (Date.now() - entry.createdAt > CACHE_TTL_MS) {
    cache.delete(hash);
    return null;
  }

  return { ...entry.report, cached: true };
}

export function setCachedReport(hash: string, report: AIReportOutput): void {
  cache.set(hash, { report, createdAt: Date.now() });

  if (cache.size > 100) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
}

export function clearReportCache(): void {
  cache.clear();
}
