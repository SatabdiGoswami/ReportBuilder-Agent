import type { SupabaseClient } from "@supabase/supabase-js";

import { getPlanLimit } from "@/lib/billing/plans";
import { env } from "@/lib/config/env";
import { SubscriptionRepository } from "@/repositories/shared.repositories";
import { getStripe } from "@/services/stripe/client";
import { getStripePriceId, planFromPriceId } from "@/services/stripe/config";
import { emailService } from "@/services/email";
import { NotificationService } from "@/services/audit";
import type { Database, PlanType } from "@/types/database";

export class BillingService {
  private subRepo: SubscriptionRepository;
  private notifications: NotificationService;

  constructor(private supabase: SupabaseClient<Database>) {
    this.subRepo = new SubscriptionRepository(supabase);
    this.notifications = new NotificationService(supabase);
  }

  async getOrCreateStripeCustomer(userId: string, email: string): Promise<string> {
    const sub = await this.subRepo.getByUserId(userId);
    if (sub?.stripe_customer_id) return sub.stripe_customer_id;

    const stripe = getStripe();
    const customer = await stripe.customers.create({
      email,
      metadata: { userId },
    });

    await this.subRepo.updateFromStripe(userId, {
      stripe_customer_id: customer.id,
    });

    return customer.id;
  }

  async createCheckoutSession(userId: string, email: string, plan: PlanType) {
    const priceId = getStripePriceId(plan);
    if (!priceId) {
      throw new Error(`Plan ${plan} is not available for checkout`);
    }

    const customerId = await this.getOrCreateStripeCustomer(userId, email);
    const stripe = getStripe();
    const trialDays = plan !== "free" ? 14 : undefined;

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: trialDays
        ? { trial_period_days: trialDays, metadata: { userId, plan } }
        : { metadata: { userId, plan } },
      success_url: `${env.NEXT_PUBLIC_APP_URL}/billing?success=true`,
      cancel_url: `${env.NEXT_PUBLIC_APP_URL}/billing?canceled=true`,
      metadata: { userId, plan },
    });

    return session;
  }

  async createPortalSession(userId: string) {
    const sub = await this.subRepo.getByUserId(userId);
    if (!sub?.stripe_customer_id) {
      throw new Error("No billing account found");
    }

    const stripe = getStripe();
    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripe_customer_id,
      return_url: `${env.NEXT_PUBLIC_APP_URL}/billing`,
    });

    return session;
  }

  async handleWebhookEvent(event: { type: string; data: { object: Record<string, unknown> } }) {
    switch (event.type) {
      case "checkout.session.completed":
        await this.onCheckoutCompleted(event.data.object);
        break;
      case "customer.subscription.updated":
      case "customer.subscription.created":
        await this.onSubscriptionUpdated(event.data.object);
        break;
      case "customer.subscription.deleted":
        await this.onSubscriptionDeleted(event.data.object);
        break;
      case "invoice.paid":
        await this.onInvoicePaid(event.data.object);
        break;
      case "invoice.payment_failed":
        await this.onInvoiceFailed(event.data.object);
        break;
    }
  }

  private async onCheckoutCompleted(session: Record<string, unknown>) {
    const userId = session.metadata as { userId?: string; plan?: PlanType } | undefined;
    if (!userId?.userId) return;

    const customerId = session.customer as string;
    const subscriptionId = session.subscription as string;

    await this.subRepo.updateFromStripe(userId.userId, {
      stripe_customer_id: customerId,
      stripe_subscription_id: subscriptionId,
      subscription_status: "active",
    });
  }

  private async onSubscriptionUpdated(sub: Record<string, unknown>) {
    const customerId = sub.customer as string;
    const subscription = await this.subRepo.getByStripeCustomerId(customerId);
    if (!subscription) return;

    const status = sub.status as string;
    const cancelAtPeriodEnd = sub.cancel_at_period_end as boolean;
    const trialEnd = sub.trial_end as number | null;

    const items = sub.items as { data: Array<{ price: { id: string } }> };
    const priceId = items?.data?.[0]?.price?.id;
    const plan = priceId ? planFromPriceId(priceId) : null;

    const updates: Record<string, unknown> = {
      stripe_subscription_id: sub.id as string,
      subscription_status: status,
      cancel_at_period_end: cancelAtPeriodEnd,
      trial_end: trialEnd ? new Date(trialEnd * 1000).toISOString() : null,
    };

    if (plan) {
      updates.plan = plan;
      updates.monthly_limit = getPlanLimit(plan);
    }

    await this.subRepo.updateFromStripe(subscription.user_id, updates);

    await this.notifications.create({
      userId: subscription.user_id,
      type: "subscription.updated",
      title: "Subscription updated",
      body: `Your plan is now ${plan ?? subscription.plan}.`,
      link: "/billing",
    });
  }

  private async onSubscriptionDeleted(sub: Record<string, unknown>) {
    const customerId = sub.customer as string;
    const subscription = await this.subRepo.getByStripeCustomerId(customerId);
    if (!subscription) return;

    await this.subRepo.updateFromStripe(subscription.user_id, {
      plan: "free",
      monthly_limit: getPlanLimit("free"),
      subscription_status: "canceled",
      stripe_subscription_id: null,
      cancel_at_period_end: false,
    });
  }

  private async onInvoicePaid(invoice: Record<string, unknown>) {
    const customerId = invoice.customer as string;
    const subscription = await this.subRepo.getByStripeCustomerId(customerId);
    if (!subscription) return;

    await this.subRepo.upsertInvoice(subscription.user_id, {
      stripe_invoice_id: invoice.id as string,
      stripe_customer_id: customerId,
      amount_due: invoice.amount_due as number,
      amount_paid: invoice.amount_paid as number,
      currency: invoice.currency as string,
      status: invoice.status as string,
      invoice_pdf_url: invoice.invoice_pdf as string | undefined,
      hosted_invoice_url: invoice.hosted_invoice_url as string | undefined,
    });

    await this.subRepo.updateFromStripe(subscription.user_id, {
      reports_used: 0,
      period_start: new Date().toISOString(),
      period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    const { data: profile } = await this.supabase
      .from("profiles")
      .select("email")
      .eq("id", subscription.user_id)
      .single();

    if (profile?.email && invoice.hosted_invoice_url) {
      const amount = ((invoice.amount_paid as number) / 100).toFixed(2);
      await emailService.sendInvoice(
        profile.email,
        `$${amount}`,
        invoice.hosted_invoice_url as string,
      );
    }
  }

  private async onInvoiceFailed(invoice: Record<string, unknown>) {
    const customerId = invoice.customer as string;
    const subscription = await this.subRepo.getByStripeCustomerId(customerId);
    if (!subscription) return;

    await this.subRepo.updateFromStripe(subscription.user_id, {
      subscription_status: "past_due",
    });
  }
}
