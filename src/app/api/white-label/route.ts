import { createServerSupabaseClient } from "@/services/supabase/server";
import { WhiteLabelRepository } from "@/repositories/workspace.repository";
import { canUseWhiteLabel } from "@/lib/billing/plans";
import { SubscriptionRepository } from "@/repositories";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new WhiteLabelRepository(supabase);
  const settings = await repo.getByUserId(user.id);
  return Response.json({ settings });
}

export async function PATCH(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const subRepo = new SubscriptionRepository(supabase);
  const sub = await subRepo.getByUserId(user.id);
  if (!sub || !canUseWhiteLabel(sub.plan)) {
    return Response.json(
      { error: "White-label requires Agency plan", upgrade: true },
      { status: 402 },
    );
  }

  const body = await request.json();
  const repo = new WhiteLabelRepository(supabase);
  const settings = await repo.upsert(user.id, {
    company_name: body.companyName,
    logo_url: body.logoUrl,
    brand_color: body.brandColor,
    custom_footer: body.customFooter,
    remove_branding: body.removeBranding,
    custom_cover_url: body.customCoverUrl,
    report_theme: body.reportTheme,
  });

  return Response.json({ settings });
}
