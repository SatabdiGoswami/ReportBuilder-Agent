import type { SupabaseClient } from "@supabase/supabase-js";

import { getPlanLimit, getMaxFileBytes, getStorageLimitBytes } from "@/lib/billing/plans";
import type { Database, PlanType } from "@/types/database";

export type UsageSnapshot = {
  plan: PlanType;
  reportsUsed: number;
  reportsRemaining: number;
  monthlyLimit: number;
  storageUsedBytes: number;
  storageLimitBytes: number;
  maxFileBytes: number;
  periodStart: string;
  periodEnd: string;
  subscriptionStatus: string;
  canGenerate: boolean;
};

export class UsageService {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getUsage(userId: string): Promise<UsageSnapshot | null> {
    const { data, error } = await this.supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const plan = data.plan as PlanType;
    const monthlyLimit = data.monthly_limit || getPlanLimit(plan);
    const reportsRemaining = Math.max(0, monthlyLimit - data.reports_used);
    const storageLimitBytes = getStorageLimitBytes(plan);
    const status = data.subscription_status ?? "active";
    const isActive = ["active", "trialing"].includes(status);

    return {
      plan,
      reportsUsed: data.reports_used,
      reportsRemaining,
      monthlyLimit,
      storageUsedBytes: data.storage_used_bytes ?? 0,
      storageLimitBytes,
      maxFileBytes: getMaxFileBytes(plan),
      periodStart: data.period_start,
      periodEnd: data.period_end,
      subscriptionStatus: status,
      canGenerate: isActive && reportsRemaining > 0,
    };
  }

  async assertCanGenerate(userId: string): Promise<UsageSnapshot> {
    const usage = await this.getUsage(userId);
    if (!usage) {
      throw new UsageLimitError("No subscription found", "no_subscription");
    }
    if (!["active", "trialing"].includes(usage.subscriptionStatus)) {
      throw new UsageLimitError("Subscription is not active", "inactive_subscription");
    }
    if (!usage.canGenerate) {
      throw new UsageLimitError("Monthly report limit reached", "limit_reached", usage);
    }
    return usage;
  }

  async assertCanUpload(userId: string, fileSizeBytes: number): Promise<UsageSnapshot> {
    const usage = await this.assertCanGenerate(userId);
    if (fileSizeBytes > usage.maxFileBytes) {
      throw new UsageLimitError("File exceeds plan size limit", "file_too_large", usage);
    }
    if (usage.storageUsedBytes + fileSizeBytes > usage.storageLimitBytes) {
      throw new UsageLimitError("Storage limit reached", "storage_limit", usage);
    }
    return usage;
  }
}

export class UsageLimitError extends Error {
  constructor(
    message: string,
    public code: string,
    public usage?: UsageSnapshot,
  ) {
    super(message);
    this.name = "UsageLimitError";
  }
}
