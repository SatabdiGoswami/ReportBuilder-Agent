import Stripe from "stripe";

import { env } from "@/lib/config/env";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) {
    throw new Error("Stripe is not configured");
  }
  if (!stripeClient) {
    stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
      typescript: true,
    });
  }
  return stripeClient;
}

export function isStripeEnabled(): boolean {
  return Boolean(env.STRIPE_SECRET_KEY);
}
