import type { PlanType } from "@/types/database";
import { PLANS } from "@/lib/billing/plans";
import { env } from "@/lib/config/env";

export function getStripePriceId(plan: PlanType): string | null {
  const config = PLANS[plan];
  if (!config.stripePriceId) return null;
  return config.stripePriceId;
}

export function planFromPriceId(priceId: string): PlanType | null {
  if (priceId === env.STRIPE_PRICE_STARTER) return "starter";
  if (priceId === env.STRIPE_PRICE_PRO) return "pro";
  if (priceId === env.STRIPE_PRICE_AGENCY) return "agency";
  return null;
}

export { PLANS };
