import { createServerSupabaseClient } from "@/services/supabase/server";
import { ReportRepository } from "@/repositories/report.repository";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ReportRepository(supabase);
  const report = await repo.duplicate(user.id, id);
  return Response.json({ report }, { status: 201 });
}
