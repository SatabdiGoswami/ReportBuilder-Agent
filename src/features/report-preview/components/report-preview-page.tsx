"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import {
  ArrowLeft,
  Copy,
  Download,
  Edit,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";

import { PageHeader } from "@/components/common";
import { Button } from "@/components/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TONE_OPTIONS } from "@/features/upload/config/constants";
import { downloadReportPdf } from "@/lib/pdf/download";
import {
  loadWorkflowState,
  saveAIReport,
  saveReportDraft,
  updateWorkflowState,
} from "@/features/upload/utils/workflow-storage";
import { streamAIReport } from "@/features/report-preview/hooks/use-ai-report";

import {
  buildPreviewFromWorkflow,
  type ReportPreviewData,
} from "../data/mock/preview";
import { ReportPreviewCard } from "./report-preview-card";

export function ReportPreviewPageContent() {
  const router = useRouter();
  const [preview, setPreview] = useState<ReportPreviewData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedMarkdown, setEditedMarkdown] = useState("");
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedTone, setSelectedTone] = useState("");

  const loadPreview = useCallback(() => {
    const workflow = loadWorkflowState();
    if (!workflow) {
      router.replace("/upload");
      return null;
    }

    const data = buildPreviewFromWorkflow(workflow);
    if (!data) {
      router.replace("/processing");
      return null;
    }

    setPreview(data);
    setEditedMarkdown(data.markdownReport);
    setSelectedTone(workflow.config.tone);
    return workflow;
  }, [router]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  const confidenceLabel = useMemo(() => {
    if (!preview) return "";
    return `${Math.round(preview.confidenceScore * 100)}%`;
  }, [preview]);

  const showCopyFeedback = useCallback((message: string) => {
    setCopyFeedback(message);
    setTimeout(() => setCopyFeedback(null), 2000);
  }, []);

  const handleCopyMarkdown = useCallback(async () => {
    const text = isEditing ? editedMarkdown : preview?.markdownReport;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    showCopyFeedback("Markdown copied!");
  }, [editedMarkdown, isEditing, preview?.markdownReport, showCopyFeedback]);

  const handleCopySummary = useCallback(async () => {
    if (!preview) return;
    await navigator.clipboard.writeText(preview.executiveSummary);
    showCopyFeedback("Summary copied!");
  }, [preview, showCopyFeedback]);

  const handleSaveDraft = useCallback(() => {
    saveReportDraft(editedMarkdown);
    showCopyFeedback("Draft saved!");
  }, [editedMarkdown, showCopyFeedback]);

  const handleRegenerate = useCallback(
    async (toneOverride?: string) => {
      const workflow = loadWorkflowState();
      if (!workflow?.processingResult) return;

      setIsRegenerating(true);
      setError(null);

      try {
        const aiReport = await streamAIReport(workflow, workflow.processingResult, {
          skipCache: true,
          toneOverride: toneOverride ?? selectedTone,
        });

        saveAIReport(aiReport);

        if (toneOverride) {
          updateWorkflowState({
            config: { ...workflow.config, tone: toneOverride },
          });
        }

        loadPreview();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to regenerate report.",
        );
      } finally {
        setIsRegenerating(false);
      }
    },
    [loadPreview, selectedTone],
  );

  const handleToneChange = useCallback(
    (tone: string) => {
      setSelectedTone(tone);
      void handleRegenerate(tone);
    },
    [handleRegenerate],
  );

  if (!preview) {
    return null;
  }

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <PageHeader
        title="Report Preview"
        description="Review your AI-generated, data-verified report before exporting."
        actions={
          <Button variant="outline" size="sm" className="gap-2 border-premium" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        }
      />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <span>{error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleRegenerate()}
            className="border-destructive/30"
          >
            Retry
          </Button>
        </div>
      )}

      {copyFeedback && (
        <p className="text-sm text-success" role="status">
          {copyFeedback}
        </p>
      )}

      <ReportPreviewCard
        data={preview}
        confidenceLabel={confidenceLabel}
        isEditing={isEditing}
        editedMarkdown={editedMarkdown}
        onMarkdownChange={setEditedMarkdown}
      />

      <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            className="gap-2 border-premium"
            onClick={() => setIsEditing((v) => !v)}
          >
            <Edit className="h-4 w-4" />
            {isEditing ? "Done Editing" : "Edit Report"}
          </Button>

          <Button
            variant="outline"
            className="gap-2 border-premium"
            onClick={handleCopyMarkdown}
          >
            <Copy className="h-4 w-4" />
            Copy Markdown
          </Button>

          <Button
            variant="outline"
            className="gap-2 border-premium"
            onClick={() => void handleCopySummary()}
          >
            <Sparkles className="h-4 w-4" />
            Copy Summary
          </Button>

          <Button
            variant="outline"
            className="gap-2 border-premium"
            onClick={handleSaveDraft}
            disabled={!isEditing}
          >
            <Save className="h-4 w-4" />
            Save Draft
          </Button>

          <Button
            variant="outline"
            className="gap-2 border-premium"
            onClick={() => void handleRegenerate()}
            disabled={isRegenerating}
          >
            {isRegenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Regenerate Report
          </Button>

        <Button
          variant="outline"
          className="gap-2 border-premium"
          onClick={() => void downloadReportPdf({
            title: preview.title,
            clientName: preview.clientName,
            businessName: preview.workflow.config.businessName,
            reportPeriod: preview.reportPeriod,
            executiveSummary: preview.executiveSummary,
            metrics: preview.metrics.map((m) => ({ label: m.label, value: m.value })),
            highlights: preview.highlights,
            recommendations: preview.recommendations,
            generatedAt: preview.generatedAt,
          }, `${preview.title}.pdf`)}
        >
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground">Change tone:</span>
          <Select value={selectedTone} onValueChange={handleToneChange} disabled={isRegenerating}>
            <SelectTrigger className="w-[200px] border-premium">
              <SelectValue placeholder="Select tone" />
            </SelectTrigger>
            <SelectContent>
              {TONE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </m.div>
  );
}
