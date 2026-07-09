import type { ReportTone } from "../types";

const TONE_INSTRUCTIONS: Record<ReportTone, string> = {
  professional:
    "Use formal, precise business language. Suitable for stakeholders and managers.",
  executive:
    "Be concise and strategic. Lead with impact. Minimize jargon. Focus on decisions.",
  "client-friendly":
    "Use warm, accessible language. Explain terms simply. Be encouraging and clear.",
  simple:
    "Use short sentences and plain language. Avoid technical terms. Be direct.",
  detailed:
    "Provide thorough explanations with context. Include nuance and supporting reasoning.",
};

export function getToneInstruction(tone: string): string {
  const normalized = tone.toLowerCase() as ReportTone;
  return TONE_INSTRUCTIONS[normalized] ?? TONE_INSTRUCTIONS.professional;
}
