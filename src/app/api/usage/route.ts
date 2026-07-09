import { createServerSupabaseClient } from "@/services/supabase/server";
import { UsageService } from "@/services/usage/usage.service";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const usageService = new UsageService(supabase);
  const usage = await usageService.getUsage(user.id);
  return Response.json({ usage });
}
