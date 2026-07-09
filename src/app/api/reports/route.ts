import { createServerSupabaseClient } from "@/services/supabase/server";
import { ReportRepository } from "@/repositories/report.repository";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const repo = new ReportRepository(supabase);
  const result = await repo.list(user.id, {
    clientId: searchParams.get("clientId") ?? undefined,
    reportType: searchParams.get("reportType") ?? undefined,
    status: (searchParams.get("status") as "draft" | "completed" | "archived") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    sort: (searchParams.get("sort") as "newest" | "oldest") ?? "newest",
    page: Number(searchParams.get("page") ?? 1),
    pageSize: Number(searchParams.get("pageSize") ?? 10),
  });

  return Response.json(result);
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const repo = new ReportRepository(supabase);
  const report = await repo.save(user.id, body);
  return Response.json({ report }, { status: 201 });
}
