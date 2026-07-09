import type { PlanType } from "@/types/database";

export type PlanConfig = {
  id: PlanType;
  name: string;
  description: string;
  monthlyReports: number;
  storageMb: number;
  maxFileMb: number;
  teamMembers: number;
  whiteLabel: boolean;
  trialDays: number;
  priceMonthly: number;
  stripePriceId?: string;
  features: string[];
};

export const PLANS: Record<PlanType, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    description: "Get started with basic reporting",
    monthlyReports: 5,
    storageMb: 50,
    maxFileMb: 5,
    teamMembers: 1,
    whiteLabel: false,
    trialDays: 0,
    priceMonthly: 0,
    features: ["5 reports/month", "50 MB storage", "PDF export", "Basic templates"],
  },
  starter: {
    id: "starter",
    name: "Starter",
    description: "For freelancers and solo marketers",
    monthlyReports: 25,
    storageMb: 500,
    maxFileMb: 10,
    teamMembers: 1,
    whiteLabel: false,
    trialDays: 14,
    priceMonthly: 19,
    stripePriceId: process.env.STRIPE_PRICE_STARTER,
    features: ["25 reports/month", "500 MB storage", "AI insights", "Email support"],
  },
  pro: {
    id: "pro",
    name: "Pro",
    description: "For growing agencies and teams",
    monthlyReports: 100,
    storageMb: 2000,
    maxFileMb: 25,
    teamMembers: 5,
    whiteLabel: false,
    trialDays: 14,
    priceMonthly: 49,
    stripePriceId: process.env.STRIPE_PRICE_PRO,
    features: ["100 reports/month", "2 GB storage", "Team (5 seats)", "Scheduled reports"],
  },
  agency: {
    id: "agency",
    name: "Agency",
    description: "White-label reports for agencies",
    monthlyReports: 500,
    storageMb: 10000,
    maxFileMb: 50,
    teamMembers: 25,
    whiteLabel: true,
    trialDays: 14,
    priceMonthly: 149,
    stripePriceId: process.env.STRIPE_PRICE_AGENCY,
    features: [
      "500 reports/month",
      "10 GB storage",
      "White-label PDFs",
      "Team (25 seats)",
      "Priority support",
    ],
  },
};

export const PAID_PLANS: PlanType[] = ["starter", "pro", "agency"];

export function getPlanLimit(plan: PlanType): number {
  return PLANS[plan].monthlyReports;
}

export function getStorageLimitBytes(plan: PlanType): number {
  return PLANS[plan].storageMb * 1024 * 1024;
}

export function getMaxFileBytes(plan: PlanType): number {
  return PLANS[plan].maxFileMb * 1024 * 1024;
}

export function canUseWhiteLabel(plan: PlanType): boolean {
  return PLANS[plan].whiteLabel;
}

export function canInviteTeam(plan: PlanType): boolean {
  return PLANS[plan].teamMembers > 1;
}
