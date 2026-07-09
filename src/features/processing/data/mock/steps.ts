export const AI_PROCESSING_STEPS = [
  { id: "parse", label: "Parsing Data", description: "Reading and validating file structure", durationMs: 1500 },
  { id: "detect", label: "Detecting Schema", description: "Matching columns to report type", durationMs: 1200 },
  { id: "metrics", label: "Calculating Metrics", description: "Computing verified KPIs", durationMs: 1800 },
  { id: "insights", label: "Finding Insights", description: "Identifying trends and patterns", durationMs: 1500 },
  { id: "executive_summary", label: "Generating Executive Summary", description: "AI writing overview", durationMs: 3000 },
  { id: "recommendations", label: "Writing Recommendations", description: "AI building action items", durationMs: 2800 },
  { id: "formatting", label: "Formatting Report", description: "Composing markdown document", durationMs: 2500 },
  { id: "finalizing", label: "Finalizing Report", description: "Preparing preview", durationMs: 1200 },
] as const;

export type AIProcessingStep = (typeof AI_PROCESSING_STEPS)[number];

export const TOTAL_AI_PROCESSING_MS = AI_PROCESSING_STEPS.reduce(
  (sum, s) => sum + s.durationMs,
  0,
);

// Legacy export for backward compatibility
export const mockProcessingSteps = AI_PROCESSING_STEPS.map((s) => ({
  id: s.id,
  label: s.label,
  description: s.description,
  durationMs: s.durationMs,
}));

export type ProcessingStep = {
  id: string;
  label: string;
  description: string;
  durationMs: number;
};

export const TOTAL_PROCESSING_MS = TOTAL_AI_PROCESSING_MS;
