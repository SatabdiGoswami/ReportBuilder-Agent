import { createServerSupabaseClient } from "@/services/supabase/server";
import {
  ClientRepository,
  ReportRepository,
  TemplateRepository,
} from "@/repositories";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return Response.json({ clients: [], reports: [], templates: [], metrics: [] });
  }

  const clientRepo = new ClientRepository(supabase);
  const reportRepo = new ReportRepository(supabase);
  const templateRepo = new TemplateRepository(supabase);

  const [clients, reports, templates, metricsResult] = await Promise.all([
    clientRepo.search(user.id, q, 5),
    reportRepo.search(user.id, q, 5),
    templateRepo.search(q, 5),
    supabase
      .from("report_metrics")
      .select("id, label, formatted_value, report_id, reports(title)")
      .eq("user_id", user.id)
      .or(`label.ilike.%${q}%,formatted_value.ilike.%${q}%`)
      .limit(5),
  ]);

  return Response.json({
    clients,
    reports,
    templates,
    metrics: metricsResult.data ?? [],
  });
}
