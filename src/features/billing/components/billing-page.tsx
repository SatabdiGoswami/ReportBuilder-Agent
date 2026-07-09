"use client";

import { useCallback, useEffect, useState } from "react";
import { m } from "framer-motion";
import { Check, CreditCard, ExternalLink } from "lucide-react";

import { PageHeader } from "@/components/common";
import { Button, Skeleton } from "@/components/ui";
import { apiGet, apiPost } from "@/lib/api/fetch";
import type { PlanConfig } from "@/lib/billing/plans";
import type { BillingInvoice, PlanType, Subscription } from "@/types/database";
import { cn } from "@/utils";

type BillingData = {
  subscription: Subscription | null;
  invoices: BillingInvoice[];
  plans: Record<PlanType, PlanConfig>;
  stripeEnabled: boolean;
};

export function BillingPageContent() {
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = useCallback(() => {
    apiGet<BillingData>("/api/billing")
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCheckout(plan: PlanType) {
    setActionLoading(plan);
    try {
      const res = await apiPost<{ url: string }>("/api/billing", { action: "checkout", plan });
      if (res.url) window.location.href = res.url;
    } finally {
      setActionLoading(null);
    }
  }

  async function handlePortal() {
    setActionLoading("portal");
    try {
      const res = await apiPost<{ url: string }>("/api/billing", { action: "portal" });
      if (res.url) window.location.href = res.url;
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    );
  }

  const sub = data?.subscription;
  const currentPlan = sub?.plan ?? "free";

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader
        title="Billing"
        description="Manage your subscription, invoices, and usage."
      />

      {sub && (
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Current plan</p>
              <p className="text-2xl font-semibold capitalize">{sub.plan}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {sub.reports_used} / {sub.monthly_limit} reports used this period
              </p>
              {sub.subscription_status === "trialing" && sub.trial_end && (
                <p className="mt-1 text-sm text-primary">
                  Trial ends {new Date(sub.trial_end).toLocaleDateString()}
                </p>
              )}
            </div>
            {data?.stripeEnabled && sub.stripe_customer_id && (
              <Button
                variant="outline"
                onClick={() => void handlePortal()}
                disabled={actionLoading === "portal"}
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Customer Portal
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data && Object.values(data.plans).map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "glass-panel flex flex-col rounded-2xl p-6",
              currentPlan === plan.id && "ring-2 ring-primary",
            )}
          >
            <h3 className="text-lg font-semibold">{plan.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
            <p className="mt-4 text-3xl font-bold">
              {plan.priceMonthly === 0 ? "Free" : `$${plan.priceMonthly}`}
              {plan.priceMonthly > 0 && (
                <span className="text-sm font-normal text-muted-foreground">/mo</span>
              )}
            </p>
            <ul className="mt-4 flex-1 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {f}
                </li>
              ))}
            </ul>
            {plan.id !== "free" && currentPlan !== plan.id && data.stripeEnabled && (
              <Button
                className="mt-6 w-full"
                onClick={() => void handleCheckout(plan.id)}
                disabled={actionLoading === plan.id}
              >
                {currentPlan === "free" || plan.priceMonthly > (data.plans[currentPlan]?.priceMonthly ?? 0)
                  ? "Upgrade"
                  : "Switch plan"}
              </Button>
            )}
            {currentPlan === plan.id && (
              <p className="mt-6 text-center text-sm font-medium text-primary">Current plan</p>
            )}
          </div>
        ))}
      </div>

      {data && data.invoices.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-semibold">Billing history</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-muted-foreground">
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2 pr-4">Amount</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {data.invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-white/[0.04]">
                    <td className="py-3 pr-4">{new Date(inv.created_at).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      ${(inv.amount_paid / 100).toFixed(2)} {inv.currency.toUpperCase()}
                    </td>
                    <td className="py-3 pr-4 capitalize">{inv.status}</td>
                    <td className="py-3">
                      {inv.hosted_invoice_url && (
                        <a
                          href={inv.hosted_invoice_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </m.div>
  );
}
