import { createServerSupabaseClient } from "@/services/supabase/server";
import { ProfileRepository } from "@/repositories";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ProfileRepository(supabase);
  const profile = await repo.getById(user.id);
  return Response.json({ profile });
}

export async function PATCH(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const repo = new ProfileRepository(supabase);
  const profile = await repo.update(user.id, {
    name: body.name,
    company_name: body.companyName,
    avatar_url: body.avatarUrl,
    logo_url: body.logoUrl,
    brand_color: body.brandColor,
    timezone: body.timezone,
    default_currency: body.defaultCurrency,
    default_tone: body.defaultTone,
    default_template: body.defaultTemplate,
  });

  return Response.json({ profile });
}
