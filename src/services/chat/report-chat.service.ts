import OpenAI from "openai";

import { env, hasOpenAIConfig } from "@/lib/config/env";
import type { ReportMetric, Report } from "@/types/database";

function buildMetricsContext(metrics: ReportMetric[]): string {
  if (!metrics.length) return "No metrics available.";
  return metrics
    .map((m) => `- ${m.label}: ${m.formatted_value}${m.unit ? ` ${m.unit}` : ""}`)
    .join("\n");
}

function buildReportContext(report: Report, metrics: ReportMetric[]): string {
  return `REPORT CONTEXT (use ONLY this data — never invent numbers):
Title: ${report.title}
Client: ${report.client_name ?? "N/A"}
Business: ${report.business_name ?? "N/A"}
Period: ${report.report_period ?? "N/A"}
Type: ${report.report_type}

Executive Summary:
${report.executive_summary ?? "N/A"}

Verified Metrics:
${buildMetricsContext(metrics)}

Highlights: ${JSON.stringify(report.highlights ?? [])}
Issues: ${JSON.stringify(report.issues ?? [])}
Recommendations: ${JSON.stringify(report.recommendations ?? [])}
`;
}

const SYSTEM_PROMPT = `You are a report analyst assistant. You answer questions about marketing/sales reports.

CRITICAL RULES:
1. NEVER invent, estimate, or calculate metrics. Only cite numbers from the VERIFIED METRICS section.
2. If asked about data not in the context, say "That data is not available in this report."
3. Be concise and professional.
4. For summaries, use only verified facts.
5. When writing emails or executive summaries, base content strictly on provided data.`;

export async function chatAboutReport(
  report: Report,
  metrics: ReportMetric[],
  messages: Array<{ role: "user" | "assistant"; content: string }>,
): Promise<string> {
  if (!hasOpenAIConfig()) {
    return "AI chat is not configured. Please set OPENAI_API_KEY.";
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const context = buildReportContext(report, metrics);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.3,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "system", content: context },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
  });

  return response.choices[0]?.message?.content ?? "I could not generate a response.";
}
