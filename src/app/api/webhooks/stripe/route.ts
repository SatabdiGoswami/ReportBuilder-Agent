import { headers } from "next/headers";
import type Stripe from "stripe";

import { createServiceSupabaseClient } from "@/services/supabase/client";
import { BillingService } from "@/services/stripe/billing.service";
import { env } from "@/lib/config/env";
import { getStripe } from "@/services/stripe/client";

export async function POST(request: Request) {
  const body = await request.text();
  const headerStore = await headers();
  const signature = headerStore.get("stripe-signature");

  if (!signature || !env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ error: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return Response.json({ error: message }, { status: 400 });
  }

  let supabase;
  try {
    supabase = createServiceSupabaseClient();
  } catch {
    return Response.json({ error: "Database unavailable" }, { status: 500 });
  }

  const billing = new BillingService(supabase);
  await billing.handleWebhookEvent({
    type: event.type,
    data: { object: event.data.object as unknown as Record<string, unknown> },
  });

  return Response.json({ received: true });
}
