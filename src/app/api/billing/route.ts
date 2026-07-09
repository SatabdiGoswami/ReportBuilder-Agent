import { createServerSupabaseClient } from "@/services/supabase/server";
import { BillingService } from "@/services/stripe/billing.service";
import { SubscriptionRepository } from "@/repositories";
import { PLANS } from "@/lib/billing/plans";
import { hasStripeConfig } from "@/lib/config/env";
import type { PlanType } from "@/types/database";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const subRepo = new SubscriptionRepository(supabase);
  const [subscription, invoices] = await Promise.all([
    subRepo.getByUserId(user.id),
    subRepo.listInvoices(user.id),
  ]);

  return Response.json({
    subscription,
    invoices,
    plans: PLANS,
    stripeEnabled: hasStripeConfig(),
  });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const action = body.action as string;
  const billing = new BillingService(supabase);

  try {
    if (action === "checkout") {
      const plan = body.plan as PlanType;
      if (!plan || plan === "free") {
        return Response.json({ error: "Invalid plan" }, { status: 400 });
      }
      const session = await billing.createCheckoutSession(user.id, user.email!, plan);
      return Response.json({ url: session.url });
    }

    if (action === "portal") {
      const session = await billing.createPortalSession(user.id);
      return Response.json({ url: session.url });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Billing error";
    return Response.json({ error: message }, { status: 400 });
  }
}
