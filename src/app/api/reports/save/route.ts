import { createServerSupabaseClient } from "@/services/supabase/server";
import { ReportRepository } from "@/repositories/report.repository";
import { buildPreviewFromProcessing } from "@/services/data-processing/formatters/preview-formatter";
import { buildSaveReportInput } from "@/features/reports/utils/build-save-input";
import { UsageService, UsageLimitError } from "@/services/usage/usage.service";
import { NotificationService } from "@/services/audit";
import type { WorkflowState } from "@/features/upload/types";

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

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
  const workflow = body.workflow as WorkflowState;

  if (!workflow?.processingResult) {
    return Response.json({ error: "Missing processing result" }, { status: 400 });
  }

  const preview = buildPreviewFromProcessing(
    workflow,
    workflow.processingResult,
    workflow.aiReport,
  );

  const saveInput = buildSaveReportInput(
    workflow,
    preview,
    workflow.aiReport,
    {
      clientId: body.clientId,
      uploadedFileId: body.uploadedFileId,
      templateSlug: body.templateSlug,
    },
  );

  const repo = new ReportRepository(supabase);
  const report = await repo.save(user.id, saveInput);

  const notifications = new NotificationService(supabase);
  await notifications.create({
    userId: user.id,
    type: "report.generated",
    title: "Report generated",
    body: report.title,
    link: `/reports/${report.id}`,
  });

  return Response.json({ report, preview }, { status: 201 });
}
