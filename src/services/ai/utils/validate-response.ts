import type { AIReportOutput } from "../types";
import { AIReportError } from "../types";

export function validateAIReportOutput(data: unknown): AIReportOutput {
  if (!data || typeof data !== "object") {
    throw new AIReportError("invalid_response", "AI returned an invalid response.", true);
  }

  const obj = data as Record<string, unknown>;

  const executiveSummary =
    typeof obj.executiveSummary === "string" ? obj.executiveSummary.trim() : "";
  const highlights = parseStringArray(obj.highlights);
  const issues = parseStringArray(obj.issues);
  const recommendations = parseStringArray(obj.recommendations);
  const nextSteps = parseStringArray(obj.nextSteps);
  const markdownReport =
    typeof obj.markdownReport === "string" ? obj.markdownReport.trim() : "";

  if (!executiveSummary) {
    throw new AIReportError("empty_response", "Executive summary was empty.", true);
  }

  if (!markdownReport) {
    throw new AIReportError("empty_response", "Markdown report was empty.", true);
  }

  return {
    executiveSummary,
    highlights,
    issues,
    recommendations,
    nextSteps,
    markdownReport,
    generatedAt:
      typeof obj.generatedAt === "string"
        ? obj.generatedAt
        : new Date().toISOString(),
    cached: Boolean(obj.cached),
    provider:
      obj.provider === "openai" || obj.provider === "gemini" || obj.provider === "groq"
        ? obj.provider
        : "openai",
  };
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((s) => s.trim());
}
