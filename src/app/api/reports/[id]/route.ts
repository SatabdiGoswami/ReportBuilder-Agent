import { createServerSupabaseClient } from "@/services/supabase/server";
import { ReportRepository } from "@/repositories/report.repository";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ReportRepository(supabase);
  const report = await repo.getById(user.id, id);
  if (!report) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ report });
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const repo = new ReportRepository(supabase);
  const report = await repo.update(user.id, id, body);
  return Response.json({ report });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ReportRepository(supabase);
  await repo.delete(user.id, id);
  return Response.json({ success: true });
}
