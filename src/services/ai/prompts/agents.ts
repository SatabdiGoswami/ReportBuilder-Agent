import type { AIReportInput } from "../types";

export function buildAgentContext(input: AIReportInput): string {
  return JSON.stringify(
    {
      reportType: input.reportType,
      clientName: input.clientName,
      businessName: input.businessName,
      reportPeriod: input.reportPeriod,
      goal: input.goal,
      tone: input.tone,
      targetAudience: input.targetAudience,
      currency: input.currency,
      notesForAi: input.notesForAi ?? "",
      verifiedMetrics: input.metrics,
      verifiedInsights: input.insights,
      warnings: input.warnings,
      topPerformers: input.topPerformers,
      bottomPerformers: input.bottomPerformers,
    },
    null,
    2,
  );
}

export const RECOMMENDATION_AGENT_PROMPT = `Based on the verified metrics and insights provided, generate business recommendations.

Return JSON: { "recommendations": ["...", "..."] }

Rules:
- Provide 4-6 specific, actionable recommendations.
- Reference exact metric values from the input.
- Examples: increase budget on top campaign, pause underperforming campaign, improve creatives, reduce spend on expensive keywords, test new audiences.
- Never invent numbers.`;

export const EXECUTIVE_SUMMARY_AGENT_PROMPT = `Write a 2-4 paragraph executive summary for this report.

Return JSON: { "executiveSummary": "..." }

Rules:
- Professional and client-friendly.
- Reference key verified metrics with exact values.
- Cover overall performance, key wins, and areas of focus.
- Align with the stated goal and target audience.
- Never invent numbers.`;

export const HIGHLIGHTS_AGENT_PROMPT = `Identify performance highlights and wins.

Return JSON: { "highlights": ["...", "..."] }

Rules:
- Provide 4-6 bullet points.
- Focus on what went well, best performers, positive trends, wins.
- Use only verified metrics and insights.
- Never invent numbers.`;

export const ISSUES_AGENT_PROMPT = `Identify areas needing attention.

Return JSON: { "issues": ["...", "..."] }

Rules:
- Provide 3-6 bullet points.
- Cover weak performers, high CPL, low CTR, budget waste, declines, risks.
- Use only verified metrics, warnings, and insights.
- Be constructive, not alarmist.
- Never invent numbers.`;

export const NEXT_STEPS_AGENT_PROMPT = `Generate a prioritized action checklist.

Return JSON: { "nextSteps": ["...", "..."] }

Rules:
- Provide 4-6 clear, practical next steps.
- Prioritize by business impact.
- Be specific and actionable.
- Reference verified data where relevant.
- Never invent numbers.`;

export function buildReportWriterPrompt(
  input: AIReportInput,
  sections: {
    executiveSummary: string;
    highlights: string[];
    issues: string[];
    recommendations: string[];
    nextSteps: string[];
  },
): string {
  return `Compose a professional Markdown report using ONLY the provided sections and verified metrics.

Return JSON: { "markdownReport": "..." }

Report structure (use these exact headings):
# ${input.clientName}
## ${input.reportType} — ${input.reportPeriod}

---

## Executive Summary
${sections.executiveSummary}

---

## Key Metrics
(Create a markdown table using ONLY these verified metrics: ${JSON.stringify(input.metrics)})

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
(Write a brief, professional closing paragraph for ${input.clientName})

Rules:
- Use exact metric values in the table — never modify them.
- Polish language but do not change facts.
- Match the ${input.tone} tone.`;
}
