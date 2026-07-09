"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { runDataPipelineFromDataset } from "@/services/data-processing";
import type { AIReportOutput } from "@/services/ai/types";
import type { PipelineProgress, ProcessingResult } from "@/services/data-processing/types";
import type { AIStreamEvent } from "@/services/ai/types";
import {
  loadWorkflowState,
  saveAIReport,
  saveProcessingResult,
  updateWorkflowState,
} from "@/features/upload/utils/workflow-storage";
import { streamAIReport } from "@/features/report-preview/hooks/use-ai-report";

import {
  mockProcessingSteps,
  TOTAL_PROCESSING_MS,
} from "../data/mock/steps";

type StreamState = {
  streamingText: string;
  currentAgent: string | null;
};

export function useProcessingPipeline() {
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    Math.ceil(TOTAL_PROCESSING_MS / 1000),
  );
  const [error, setError] = useState<string | null>(null);
  const [streamState, setStreamState] = useState<StreamState>({
    streamingText: "",
    currentAgent: null,
  });
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const workflow = loadWorkflowState();
    if (!workflow) {
      router.replace("/upload");
      return;
    }

    if (workflow.processingResult && workflow.aiReport) {
      setIsComplete(true);
      setProgress(100);
      setRemainingSeconds(0);
      setCurrentStepIndex(mockProcessingSteps.length - 1);
      setTimeout(() => router.push("/report-preview"), 800);
      return;
    }

    const dataset = workflow.cleanDataset;
    if (!dataset || dataset.rowCount === 0) {
      setError("No dataset found. Please upload your file again.");
      setTimeout(() => router.replace("/upload"), 2000);
      return;
    }

    let elapsed = 0;
    let stepIndex = 0;
    let pipelineDone = false;
    let aiDone = false;
    let processingResult: ProcessingResult | null =
      workflow.processingResult ?? null;

    const interval = setInterval(() => {
      if (!pipelineDone || !aiDone) {
        elapsed += 100;
      }

      const timeProgress = Math.min(
        Math.round((elapsed / TOTAL_PROCESSING_MS) * 100),
        pipelineDone && aiDone ? 100 : 95,
      );
      setProgress(timeProgress);
      setRemainingSeconds(
        Math.max(0, Math.ceil((TOTAL_PROCESSING_MS - elapsed) / 1000)),
      );

      let stepElapsed = 0;
      for (let i = 0; i < mockProcessingSteps.length; i++) {
        stepElapsed += mockProcessingSteps[i].durationMs;
        if (elapsed < stepElapsed) {
          if (i !== stepIndex) {
            stepIndex = i;
            setCurrentStepIndex(i);
          }
          break;
        }
        if (i === mockProcessingSteps.length - 1) {
          setCurrentStepIndex(i);
        }
      }

      if (pipelineDone && aiDone && elapsed >= TOTAL_PROCESSING_MS) {
        clearInterval(interval);
        setIsComplete(true);
        setProgress(100);
        setRemainingSeconds(0);

        const saved = loadWorkflowState();
        const target = saved?.savedReportId
          ? `/reports/${saved.savedReportId}`
          : "/report-preview";
        setTimeout(() => router.push(target), 1200);
      }
    }, 100);

    async function runPipeline() {
      try {
        if (!processingResult) {
          processingResult = runDataPipelineFromDataset(
            dataset!,
            workflow!.fileName,
            workflow!.fileSize,
            workflow!.fileSummary.extension,
            {
              userReportType: workflow!.config.reportType,
              currency: workflow!.config.currency,
              onProgress: (p: PipelineProgress) => {
                if (p.progress >= 85) {
                  setCurrentStepIndex(3);
                }
              },
            },
          );
          saveProcessingResult(processingResult);
        }

        pipelineDone = true;
        setCurrentStepIndex(4);

        const aiReport: AIReportOutput = await streamAIReport(
          workflow!,
          processingResult,
          {
            onEvent: (event: AIStreamEvent) => {
              if (event.type === "agent" && event.status === "running") {
                setStreamState((prev) => ({
                  ...prev,
                  currentAgent: event.agent,
                }));
                const agentStepMap: Record<string, number> = {
                  executive_summary: 4,
                  recommendation: 5,
                  highlights: 4,
                  issues: 4,
                  next_steps: 5,
                  report_writer: 6,
                };
                if (event.agent && agentStepMap[event.agent] !== undefined) {
                  setCurrentStepIndex(agentStepMap[event.agent]);
                }
              }

              if (event.type === "stream" && event.chunk) {
                setStreamState((prev) => ({
                  ...prev,
                  streamingText: prev.streamingText + event.chunk,
                }));
              }

              if (event.type === "step" && event.step === "finalizing_report") {
                setCurrentStepIndex(7);
              }
            },
          },
        );

        saveAIReport(aiReport);
        aiDone = true;
        setCurrentStepIndex(mockProcessingSteps.length - 1);

        const workflowWithAi = {
          ...workflow!,
          processingResult,
          aiReport,
        };

        try {
          const saveRes = await fetch("/api/reports/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              workflow: workflowWithAi,
              uploadedFileId: workflow!.uploadedFileId,
              templateSlug: workflow!.templateSlug,
            }),
          });

          if (saveRes.ok) {
            const { report } = await saveRes.json() as { report: { id: string } };
            updateWorkflowState({ savedReportId: report.id });
          }
        } catch {
          // Report preview still works from sessionStorage if save fails
        }
      } catch (err) {
        clearInterval(interval);
        setError(
          err instanceof Error ? err.message : "Processing failed. Please try again.",
        );
      }
    }

    void runPipeline();

    return () => clearInterval(interval);
  }, [router]);

  return {
    steps: mockProcessingSteps,
    currentStepIndex,
    progress,
    isComplete,
    remainingSeconds,
    currentStep: mockProcessingSteps[currentStepIndex],
    error,
    streamingText: streamState.streamingText,
    currentAgent: streamState.currentAgent,
  };
}
