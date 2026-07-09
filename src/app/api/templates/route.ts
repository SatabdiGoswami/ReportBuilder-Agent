import { createServerSupabaseClient } from "@/services/supabase/server";
import { TemplateRepository } from "@/repositories";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new TemplateRepository(supabase);
  const templates = await repo.list(user.id);
  return Response.json({ templates });
}
