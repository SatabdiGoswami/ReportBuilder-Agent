import type {
  AIReportInput,
  AIReportOutput,
  AIStreamEvent,
  OrchestratorOptions,
} from "./types";
import { AIReportError } from "./types";
import {
  runExecutiveSummaryAgent,
  runHighlightsAgent,
  runIssuesAgent,
  runNextStepsAgent,
  runRecommendationAgent,
} from "./agents";
import {
  buildMarkdownReportFallback,
  runReportWriter,
} from "./agents/report-writer";
import { getCachedReport, hashReportInput, setCachedReport } from "./cache/report-cache";
import { getAIProvider } from "./providers/factory";

function emit(
  onEvent: OrchestratorOptions["onEvent"],
  event: AIStreamEvent,
): void {
  onEvent?.(event);
}

function buildFallbackSections(input: AIReportInput) {
  const executiveSummary = `This ${input.tone} report for ${input.clientName} covers ${input.reportPeriod}. Analysis identified ${input.insights.length} key insights across verified metrics for ${input.targetAudience}.`;

  const highlights =
    input.topPerformers.length > 0
      ? input.topPerformers.slice(0, 4).map(
          (p) => `${p.name} leads with ${p.value} (${p.metric}).`,
        )
      : input.insights.slice(0, 3);

  const issues =
    input.bottomPerformers.length > 0
      ? input.bottomPerformers.slice(0, 3).map(
          (p) => `${p.name} underperforms with ${p.value} (${p.metric}).`,
        )
      : input.warnings.slice(0, 3);

  const recommendations = input.insights.slice(0, 4).map((insight) => {
    if (insight.toLowerCase().includes("low") || insight.toLowerCase().includes("below")) {
      return `Address performance gap: ${insight}`;
    }
    return `Leverage opportunity: ${insight}`;
  });

  const nextSteps = [
    `Review top performer strategies for ${input.businessName}`,
    `Address underperforming areas identified in the report`,
    `Align next period goals with: ${input.goal}`,
    `Schedule follow-up with ${input.targetAudience}`,
  ];

  return { executiveSummary, highlights, issues, recommendations, nextSteps };
}

export async function generateAIReport(
  options: OrchestratorOptions,
): Promise<AIReportOutput> {
  const { input, onEvent, skipCache = false } = options;
  const hash = hashReportInput(input);

  if (!skipCache) {
    const cached = getCachedReport(hash);
    if (cached) {
      emit(onEvent, { type: "step", step: "cache", status: "complete", message: "Loaded from cache" });
      emit(onEvent, { type: "complete", report: cached });
      return cached;
    }
  }

  const provider = getAIProvider();

  if (!provider.isAvailable()) {
    emit(onEvent, { type: "step", step: "fallback", status: "running", message: "Using template report" });
    const sections = buildFallbackSections(input);
    const markdownReport = buildMarkdownReportFallback(input, sections);
    const report: AIReportOutput = {
      ...sections,
      markdownReport,
      generatedAt: new Date().toISOString(),
      cached: false,
      provider: provider.name,
    };
    emit(onEvent, { type: "complete", report });
    return report;
  }

  try {
    emit(onEvent, { type: "agent", agent: "executive_summary", status: "running" });
    emit(onEvent, { type: "agent", agent: "recommendation", status: "running" });
    emit(onEvent, { type: "agent", agent: "highlights", status: "running" });
    emit(onEvent, { type: "agent", agent: "issues", status: "running" });
    emit(onEvent, { type: "agent", agent: "next_steps", status: "running" });

    const [summaryResult, recommendationResult, highlightsResult, issuesResult, nextStepsResult] =
      await Promise.all([
        runExecutiveSummaryAgent(provider, input),
        runRecommendationAgent(provider, input),
        runHighlightsAgent(provider, input),
        runIssuesAgent(provider, input),
        runNextStepsAgent(provider, input),
      ]);

    emit(onEvent, { type: "agent", agent: "executive_summary", status: "complete" });
    emit(onEvent, { type: "content", field: "executiveSummary", content: summaryResult.executiveSummary });
    emit(onEvent, { type: "agent", agent: "recommendation", status: "complete" });
    emit(onEvent, { type: "agent", agent: "highlights", status: "complete" });
    emit(onEvent, { type: "agent", agent: "issues", status: "complete" });
    emit(onEvent, { type: "agent", agent: "next_steps", status: "complete" });

    const sections = {
      executiveSummary: summaryResult.executiveSummary,
      highlights: highlightsResult.highlights,
      issues: issuesResult.issues,
      recommendations: recommendationResult.recommendations,
      nextSteps: nextStepsResult.nextSteps,
    };

    emit(onEvent, { type: "agent", agent: "report_writer", status: "running" });
    emit(onEvent, { type: "step", step: "formatting_report", status: "running" });

    let markdownReport = "";

    try {
      markdownReport = await runReportWriter(provider, input, sections, (chunk) => {
        emit(onEvent, { type: "stream", chunk });
      });
    } catch {
      markdownReport = buildMarkdownReportFallback(input, sections);
    }

    emit(onEvent, { type: "agent", agent: "report_writer", status: "complete" });
    emit(onEvent, { type: "step", step: "finalizing_report", status: "complete" });

    const report: AIReportOutput = {
      ...sections,
      markdownReport,
      generatedAt: new Date().toISOString(),
      cached: false,
      provider: provider.name,
    };

    setCachedReport(hash, report);
    emit(onEvent, { type: "complete", report });
    return report;
  } catch (error) {
    if (error instanceof AIReportError) {
      emit(onEvent, {
        type: "error",
        code: error.code,
        message: error.message,
        retryable: error.retryable,
      });
      throw error;
    }

    const aiError = new AIReportError("unknown", "Failed to generate AI report.", true);
    emit(onEvent, {
      type: "error",
      code: aiError.code,
      message: aiError.message,
      retryable: true,
    });
    throw aiError;
  }
}
