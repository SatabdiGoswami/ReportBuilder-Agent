import type { AIReportOutput } from "@/services/ai/types";
import type { CleanDataset, ProcessingResult } from "@/services/data-processing/types";

import {
  WORKFLOW_DATA_KEY,
  WORKFLOW_DRAFT_KEY,
  WORKFLOW_STORAGE_KEY,
} from "../config/constants";
import type { WorkflowState } from "../types";

type StoredWorkflow = Omit<WorkflowState, "cleanDataset">;

export function saveWorkflowState(
  state: WorkflowState,
  cleanDataset?: CleanDataset,
): void {
  if (typeof window === "undefined") return;

  const { cleanDataset: _dataset, ...stored } = state;

  sessionStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(stored));

  if (cleanDataset) {
    sessionStorage.setItem(WORKFLOW_DATA_KEY, JSON.stringify(cleanDataset));
  }
}

export function saveProcessingResult(result: ProcessingResult): void {
  if (typeof window === "undefined") return;

  const workflow = loadWorkflowState();
  if (!workflow) return;

  saveWorkflowState({ ...workflow, processingResult: result });
  sessionStorage.removeItem(WORKFLOW_DATA_KEY);
}

export function saveAIReport(report: AIReportOutput): void {
  if (typeof window === "undefined") return;

  const workflow = loadWorkflowState();
  if (!workflow) return;

  saveWorkflowState({ ...workflow, aiReport: report });
}

export function saveReportDraft(markdown: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(WORKFLOW_DRAFT_KEY, markdown);
}

export function loadReportDraft(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(WORKFLOW_DRAFT_KEY);
}

export function loadWorkflowState(): WorkflowState | null {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(WORKFLOW_STORAGE_KEY);
  if (!raw) return null;

  try {
    const stored = JSON.parse(raw) as StoredWorkflow;

    const dataRaw = sessionStorage.getItem(WORKFLOW_DATA_KEY);
    let cleanDataset: CleanDataset | undefined;

    if (dataRaw) {
      try {
        cleanDataset = JSON.parse(dataRaw) as CleanDataset;
      } catch {
        cleanDataset = undefined;
      }
    }

    return { ...stored, cleanDataset };
  } catch {
    return null;
  }
}

export function loadCleanDataset(): CleanDataset | null {
  if (typeof window === "undefined") return null;
  const dataRaw = sessionStorage.getItem(WORKFLOW_DATA_KEY);
  if (!dataRaw) return null;
  try {
    return JSON.parse(dataRaw) as CleanDataset;
  } catch {
    return null;
  }
}

export function clearWorkflowState(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(WORKFLOW_STORAGE_KEY);
  sessionStorage.removeItem(WORKFLOW_DATA_KEY);
  sessionStorage.removeItem(WORKFLOW_DRAFT_KEY);
}

export function updateWorkflowState(partial: Partial<WorkflowState>): void {
  const current = loadWorkflowState();
  if (!current) return;
  saveWorkflowState({ ...current, ...partial }, current.cleanDataset);
}
