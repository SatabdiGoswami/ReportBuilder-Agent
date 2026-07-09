"use client";

import { StepIndicator } from "./step-indicator";
import type { ProcessingStep } from "../data/mock/steps";

type ProcessingTimelineProps = {
  steps: ProcessingStep[];
  currentStepIndex: number;
  isComplete: boolean;
};

export function ProcessingTimeline({
  steps,
  currentStepIndex,
  isComplete,
}: ProcessingTimelineProps) {
  return (
    <ol className="space-y-0" aria-label="Processing steps">
      {steps.map((step, index) => (
        <StepIndicator
          key={step.id}
          step={step}
          index={index}
          currentIndex={currentStepIndex}
          isComplete={isComplete}
          totalSteps={steps.length}
        />
      ))}
    </ol>
  );
}
