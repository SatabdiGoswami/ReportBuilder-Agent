import type { SupabaseClient } from "@supabase/supabase-js";

import {
  getAuthCallbackUrl,
  getPasswordResetRedirectUrl,
  mapAuthErrorMessage,
} from "@/services/supabase/auth";
import type { Database } from "@/types/database";

import type {
  ForgotPasswordInput,
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
} from "../validations/schemas";
import { upsertProfile } from "./profile.service";

type Supabase = SupabaseClient<Database>;

export async function signUpWithEmail(
  supabase: Supabase,
  input: SignUpInput,
) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { name: input.name },
      emailRedirectTo: getAuthCallbackUrl("/dashboard"),
    },
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }

  if (data.user) {
    await upsertProfile(supabase, {
      id: data.user.id,
      name: input.name,
      email: input.email,
    });
  }

  return data;
}

export async function signInWithEmail(
  supabase: Supabase,
  input: SignInInput,
) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }

  return data;
}

export async function signInWithGoogle(supabase: Supabase) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getAuthCallbackUrl("/dashboard"),
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }

  return data;
}

export async function signOutUser(supabase: Supabase) {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }
}

export async function sendPasswordResetEmail(
  supabase: Supabase,
  input: ForgotPasswordInput,
) {
  const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
    redirectTo: getPasswordResetRedirectUrl(),
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }
}

export async function updateUserPassword(
  supabase: Supabase,
  input: ResetPasswordInput,
) {
  const { error } = await supabase.auth.updateUser({
    password: input.password,
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }
}
