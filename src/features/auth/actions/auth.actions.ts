"use server";

import { redirect } from "next/navigation";

import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/actions/create-action";
import { createServerSupabaseClient } from "@/services/supabase/server";

import {
  sendPasswordResetEmail,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  updateUserPassword,
} from "../services/auth.service";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type SignInInput,
  type SignUpInput,
} from "../validations/schemas";
import { AUTH_ROUTES } from "../utils/routes";

function validationErrors(
  fieldErrors: Record<string, string[] | undefined>,
): ActionResult<never> {
  const flattened: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(fieldErrors)) {
    if (value) flattened[key] = value;
  }
  return actionError("Please fix the errors below.", flattened);
}

export async function signUpAction(
  input: SignUpInput,
): Promise<ActionResult<{ message: string }>> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return validationErrors(parsed.error.flatten().fieldErrors);
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { user } = await signUpWithEmail(supabase, parsed.data);

    if (user && !user.confirmed_at) {
      return actionSuccess({
        message:
          "Account created! Check your email to confirm your address, then sign in.",
      });
    }
  } catch (error) {
    return actionError(
      error instanceof Error ? error.message : "Sign up failed",
    );
  }

  redirect(AUTH_ROUTES.dashboard);
}

export async function signInAction(
  input: SignInInput,
  redirectTo?: string,
): Promise<ActionResult<never>> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return validationErrors(parsed.error.flatten().fieldErrors);
  }

  try {
    const supabase = await createServerSupabaseClient();
    await signInWithEmail(supabase, parsed.data);
  } catch (error) {
    return actionError(
      error instanceof Error ? error.message : "Sign in failed",
    );
  }

  redirect(redirectTo || AUTH_ROUTES.dashboard);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await signOutUser(supabase);
  redirect(AUTH_ROUTES.login);
}

export async function forgotPasswordAction(
  input: ForgotPasswordInput,
): Promise<ActionResult<{ message: string }>> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return validationErrors(parsed.error.flatten().fieldErrors);
  }

  try {
    const supabase = await createServerSupabaseClient();
    await sendPasswordResetEmail(supabase, parsed.data);

    return actionSuccess({
      message:
        "If an account exists for that email, we've sent password reset instructions.",
    });
  } catch (error) {
    return actionError(
      error instanceof Error ? error.message : "Failed to send reset email",
    );
  }
}

export async function resetPasswordAction(
  input: ResetPasswordInput,
): Promise<ActionResult<never>> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return validationErrors(parsed.error.flatten().fieldErrors);
  }

  try {
    const supabase = await createServerSupabaseClient();
    await updateUserPassword(supabase, parsed.data);
  } catch (error) {
    return actionError(
      error instanceof Error ? error.message : "Failed to reset password",
    );
  }

  redirect(AUTH_ROUTES.dashboard);
}
