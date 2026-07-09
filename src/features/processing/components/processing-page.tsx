"use client";

import { m } from "framer-motion";

import { PageHeader } from "@/components/common";

import { ProcessingTimeline } from "./processing-timeline";
import { ProgressCard } from "./progress-card";
import { StreamingText } from "@/features/report-preview/components/streaming-text";
import { useProcessingPipeline } from "../hooks/use-processing-pipeline";

export function ProcessingPageContent() {
  const {
    steps,
    currentStepIndex,
    progress,
    isComplete,
    remainingSeconds,
    currentStep,
    error,
    streamingText,
    currentAgent,
  } = useProcessingPipeline();

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto max-w-2xl space-y-8"
    >
      <PageHeader
        title="Generating Your Report"
        description="Verified metrics analyzed. AI agents are writing your client-ready report."
      />

      {error && (
        <p className="text-center text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <ProgressCard
        progress={progress}
        remainingSeconds={remainingSeconds}
        currentStepLabel={currentStep?.label ?? "Processing..."}
        isComplete={isComplete}
      />

      {streamingText && (
        <div className="glass-panel rounded-2xl p-4 sm:p-6">
          <p className="mb-2 text-xs font-medium text-primary">
            {currentAgent ? `AI Agent: ${currentAgent.replace(/_/g, " ")}` : "Composing report..."}
          </p>
          <StreamingText text={streamingText} isActive={!isComplete} />
        </div>
      )}

      <div className="glass-panel rounded-2xl p-6 sm:p-8">
        <ProcessingTimeline
          steps={steps}
          currentStepIndex={currentStepIndex}
          isComplete={isComplete}
        />
      </div>
    </m.div>
  );
}
