import { z } from "zod";

import { createServerSupabaseClient } from "@/services/supabase/server";
import {
  buildAIReportInput,
  generateAIReport,
} from "@/services/ai";
import type { AIStreamEvent } from "@/services/ai/types";
import type { ProcessingResult } from "@/services/data-processing/types";
import type { WorkflowState } from "@/features/upload/types";

const requestSchema = z.object({
  workflow: z.object({
    fileName: z.string(),
    fileSize: z.number(),
    fileSummary: z.object({
      filename: z.string(),
      rows: z.number(),
      columns: z.number(),
      extension: z.string(),
      uploadedAt: z.string(),
      estimatedProcessingTime: z.string(),
    }),
    config: z.object({
      reportType: z.string(),
      tone: z.string(),
      detailLevel: z.string(),
      currency: z.string(),
      clientName: z.string(),
      businessName: z.string(),
      reportPeriod: z.string(),
      goalOfReport: z.string(),
      notesForAi: z.string().optional(),
      targetAudience: z.string(),
    }),
  }),
  processingResult: z.custom<ProcessingResult>(),
  skipCache: z.boolean().optional(),
  toneOverride: z.string().optional(),
});

function encodeEvent(event: AIStreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { UsageService, UsageLimitError } = await import("@/services/usage/usage.service");
    try {
      const usageService = new UsageService(supabase);
      await usageService.assertCanGenerate(user.id);
    } catch (err) {
      if (err instanceof UsageLimitError) {
        return Response.json(
          { error: err.message, code: err.code, usage: err.usage, upgrade: true },
          { status: 402 },
        );
      }
      throw err;
    }

    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { workflow, processingResult, skipCache, toneOverride } = parsed.data;

    const workflowState = workflow as WorkflowState;
    const input = buildAIReportInput(workflowState, processingResult);

    if (toneOverride) {
      input.tone = toneOverride;
    }

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        const emit = (event: AIStreamEvent) => {
          controller.enqueue(encoder.encode(encodeEvent(event)));
        };

        try {
          await generateAIReport({
            input,
            skipCache,
            onEvent: emit,
          });
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Failed to generate report";
          emit({
            type: "error",
            code: "unknown",
            message,
            retryable: true,
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
