import type { AIProvider, AIReportInput } from "../types";
import { buildReportWriterPrompt } from "../prompts/agents";
import { buildSystemPrompt } from "../prompts/system";
import { getToneInstruction } from "../prompts/tone";

export type ReportSections = {
  executiveSummary: string;
  highlights: string[];
  issues: string[];
  recommendations: string[];
  nextSteps: string[];
};

export async function runReportWriter(
  provider: AIProvider,
  input: AIReportInput,
  sections: ReportSections,
  onChunk?: (chunk: string) => void,
): Promise<string> {
  const systemPrompt = buildSystemPrompt(getToneInstruction(input.tone));
  const userPrompt = buildReportWriterPrompt(input, sections);

  const response = await provider.generateText({
    systemPrompt: `${systemPrompt}\n\nReturn ONLY the markdown report content. Do not wrap in JSON.`,
    userPrompt,
    temperature: 0.4,
    maxTokens: 4000,
    onChunk,
  });

  return response.trim();
}

export function buildMarkdownReportFallback(
  input: AIReportInput,
  sections: ReportSections,
): string {
  const metricsTable = [
    "| Metric | Value |",
    "| --- | --- |",
    ...input.metrics.map((m) => `| ${m.label} | ${m.value} |`),
  ].join("\n");

  return `# ${input.clientName}
## ${input.reportType} — ${input.reportPeriod}

---

## Executive Summary

${sections.executiveSummary}

---

## Key Metrics

${metricsTable}

---

## Performance Highlights

${sections.highlights.map((h) => `- ${h}`).join("\n")}

---

## Areas Needing Attention

${sections.issues.map((i) => `- ${i}`).join("\n")}

---

## Recommendations

${sections.recommendations.map((r) => `- ${r}`).join("\n")}

---

## Next Steps

${sections.nextSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}

---

## Closing Message

Thank you for reviewing this ${input.reportPeriod} performance report. We look forward to supporting ${input.businessName} in achieving the goals outlined above.`;
}
