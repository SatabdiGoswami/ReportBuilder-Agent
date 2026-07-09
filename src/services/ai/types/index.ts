export type AIProviderName = "openai" | "gemini" | "groq";

export type ReportTone =
  | "professional"
  | "executive"
  | "client-friendly"
  | "simple"
  | "detailed";

export type VerifiedMetric = {
  label: string;
  value: string;
  key?: string;
};

export type VerifiedPerformer = {
  name: string;
  metric: string;
  value: string;
};

export type AIReportInput = {
  reportType: string;
  clientName: string;
  businessName: string;
  reportPeriod: string;
  goal: string;
  tone: string;
  detailLevel: string;
  targetAudience: string;
  currency: string;
  notesForAi?: string;
  metrics: VerifiedMetric[];
  insights: string[];
  warnings: string[];
  topPerformers: VerifiedPerformer[];
  bottomPerformers: VerifiedPerformer[];
};

export type AIReportOutput = {
  executiveSummary: string;
  highlights: string[];
  issues: string[];
  recommendations: string[];
  nextSteps: string[];
  markdownReport: string;
  generatedAt: string;
  cached: boolean;
  provider: AIProviderName;
};

export type AgentName =
  | "recommendation"
  | "executive_summary"
  | "highlights"
  | "issues"
  | "next_steps"
  | "report_writer";

export type AgentResultMap = {
  recommendation: { recommendations: string[] };
  executive_summary: { executiveSummary: string };
  highlights: { highlights: string[] };
  issues: { issues: string[] };
  next_steps: { nextSteps: string[] };
  report_writer: { markdownReport: string };
};

export type AIStreamEvent =
  | { type: "step"; step: string; status: "running" | "complete" | "error"; message?: string }
  | { type: "agent"; agent: AgentName; status: "running" | "complete" | "error" }
  | { type: "content"; field: keyof AIReportOutput; content: string }
  | { type: "stream"; chunk: string }
  | { type: "complete"; report: AIReportOutput }
  | { type: "error"; code: string; message: string; retryable: boolean };

export type GenerateJSONOptions = {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
};

export type GenerateTextOptions = GenerateJSONOptions & {
  onChunk?: (chunk: string) => void;
};

export interface AIProvider {
  readonly name: AIProviderName;
  isAvailable(): boolean;
  generateJSON<T>(options: GenerateJSONOptions): Promise<T>;
  generateText(options: GenerateTextOptions): Promise<string>;
}

export type OrchestratorOptions = {
  input: AIReportInput;
  onEvent?: (event: AIStreamEvent) => void;
  skipCache?: boolean;
};

export type AIErrorCode =
  | "provider_unavailable"
  | "api_timeout"
  | "rate_limit"
  | "invalid_response"
  | "network_error"
  | "empty_response"
  | "unknown";

export class AIReportError extends Error {
  constructor(
    public readonly code: AIErrorCode,
    message: string,
    public readonly retryable = false,
  ) {
    super(message);
    this.name = "AIReportError";
  }
}
