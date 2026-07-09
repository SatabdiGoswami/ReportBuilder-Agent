import type { SupabaseClient, User } from "@supabase/supabase-js";

import { env } from "@/lib/config/env";
import type { Database } from "@/types/database";

type Supabase = SupabaseClient<Database>;

export async function getAuthenticatedUser(
  supabase: Supabase,
): Promise<User | null> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

export function getAuthCallbackUrl(next = "/dashboard"): string {
  const base = env.NEXT_PUBLIC_APP_URL;
  return `${base}/auth/callback?next=${encodeURIComponent(next)}`;
}

export function getPasswordResetRedirectUrl(): string {
  return getAuthCallbackUrl("/reset-password");
}

export function mapAuthErrorMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Invalid email or password. Please try again.";
  }
  if (normalized.includes("user already registered")) {
    return "An account with this email already exists.";
  }
  if (normalized.includes("password should be at least")) {
    return "Password must be at least 8 characters.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email before signing in.";
  }
  if (normalized.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  return message;
}
