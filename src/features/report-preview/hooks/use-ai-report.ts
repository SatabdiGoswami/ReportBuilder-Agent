"use client";

import { useCallback } from "react";

import type { AIStreamEvent, AIReportOutput } from "@/services/ai/types";
import type { ProcessingResult } from "@/services/data-processing/types";
import type { WorkflowState } from "@/features/upload/types";

export type AIStreamCallback = (event: AIStreamEvent) => void;

export async function streamAIReport(
  workflow: WorkflowState,
  processingResult: ProcessingResult,
  options?: {
    skipCache?: boolean;
    toneOverride?: string;
    onEvent?: AIStreamCallback;
  },
): Promise<AIReportOutput> {
  const response = await fetch("/api/reports/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      workflow: {
        fileName: workflow.fileName,
        fileSize: workflow.fileSize,
        fileSummary: workflow.fileSummary,
        config: workflow.config,
      },
      processingResult,
      skipCache: options?.skipCache,
      toneOverride: options?.toneOverride,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(
      typeof error.error === "string" ? error.error : "Failed to generate AI report",
    );
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("No response stream available");
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let finalReport: AIReportOutput | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const event = JSON.parse(line.slice(6)) as Parameters<AIStreamCallback>[0];
        options?.onEvent?.(event);

        if (event.type === "complete" && event.report) {
          finalReport = event.report;
        }

        if (event.type === "error") {
          throw new Error(event.message ?? "AI generation failed");
        }
      } catch (parseError) {
        if (parseError instanceof Error && parseError.message !== "AI generation failed") {
          continue;
        }
        throw parseError;
      }
    }
  }

  if (!finalReport) {
    throw new Error("AI report generation did not complete");
  }

  return finalReport;
}

export function useAIReportStream() {
  const generate = useCallback(streamAIReport, []);
  return { generate };
}
