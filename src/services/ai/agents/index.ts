import type { AIProvider, AIReportInput, AgentResultMap } from "../types";
import {
  buildAgentContext,
  EXECUTIVE_SUMMARY_AGENT_PROMPT,
  HIGHLIGHTS_AGENT_PROMPT,
  ISSUES_AGENT_PROMPT,
  NEXT_STEPS_AGENT_PROMPT,
  RECOMMENDATION_AGENT_PROMPT,
} from "../prompts/agents";
import { buildSystemPrompt } from "../prompts/system";
import { getToneInstruction } from "../prompts/tone";

async function runAgent<T extends keyof AgentResultMap>(
  provider: AIProvider,
  input: AIReportInput,
  agentPrompt: string,
): Promise<AgentResultMap[T]> {
  const systemPrompt = buildSystemPrompt(getToneInstruction(input.tone));
  const userPrompt = `${agentPrompt}\n\nVERIFIED DATA:\n${buildAgentContext(input)}`;

  return provider.generateJSON<AgentResultMap[T]>({
    systemPrompt,
    userPrompt,
    temperature: 0.5,
  });
}

export async function runRecommendationAgent(
  provider: AIProvider,
  input: AIReportInput,
): Promise<AgentResultMap["recommendation"]> {
  return runAgent<"recommendation">(provider, input, RECOMMENDATION_AGENT_PROMPT);
}

export async function runExecutiveSummaryAgent(
  provider: AIProvider,
  input: AIReportInput,
): Promise<AgentResultMap["executive_summary"]> {
  return runAgent<"executive_summary">(provider, input, EXECUTIVE_SUMMARY_AGENT_PROMPT);
}

export async function runHighlightsAgent(
  provider: AIProvider,
  input: AIReportInput,
): Promise<AgentResultMap["highlights"]> {
  return runAgent<"highlights">(provider, input, HIGHLIGHTS_AGENT_PROMPT);
}

export async function runIssuesAgent(
  provider: AIProvider,
  input: AIReportInput,
): Promise<AgentResultMap["issues"]> {
  return runAgent<"issues">(provider, input, ISSUES_AGENT_PROMPT);
}

export async function runNextStepsAgent(
  provider: AIProvider,
  input: AIReportInput,
): Promise<AgentResultMap["next_steps"]> {
  return runAgent<"next_steps">(provider, input, NEXT_STEPS_AGENT_PROMPT);
}
