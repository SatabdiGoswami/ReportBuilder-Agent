"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { resetPasswordAction } from "../actions/auth.actions";
import { AuthCard } from "./auth-card";
import { AuthErrorAlert } from "./auth-error-alert";
import { AuthFormField } from "./auth-form-field";
import { AuthPageTransition } from "./auth-page-transition";
import { PasswordInput } from "./password-input";
import { AuthSubmitButton } from "./social-login-button";
import { AUTH_ROUTES } from "../utils/routes";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "../validations/schemas";

export function ResetPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(data: ResetPasswordInput) {
    setServerError(null);
    const result = await resetPasswordAction(data);
    if (result && !result.success) {
      setServerError(result.error);
    }
  }

  return (
    <AuthPageTransition>
      <AuthCard
        title="Reset your password"
        description="Choose a strong new password for your account"
        footer={
          <Link
            href={AUTH_ROUTES.login}
            className="font-medium text-primary hover:underline"
          >
            Back to sign in
          </Link>
        }
      >
        <AuthErrorAlert message={serverError} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AuthFormField
            label="New password"
            htmlFor="password"
            error={errors.password?.message}
          >
            <PasswordInput
              id="password"
              placeholder="••••••••"
              autoComplete="new-password"
              {...register("password")}
            />
          </AuthFormField>

          <AuthFormField
            label="Confirm new password"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
          >
            <PasswordInput
              id="confirmPassword"
              placeholder="••••••••"
              autoComplete="new-password"
              {...register("confirmPassword")}
            />
          </AuthFormField>

          <AuthSubmitButton isLoading={isSubmitting}>
            Update password
          </AuthSubmitButton>
        </form>
      </AuthCard>
    </AuthPageTransition>
  );
}
