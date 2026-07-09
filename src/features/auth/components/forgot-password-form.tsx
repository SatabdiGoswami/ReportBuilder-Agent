"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui";

import { forgotPasswordAction } from "../actions/auth.actions";
import { AuthCard } from "./auth-card";
import { AuthErrorAlert } from "./auth-error-alert";
import { AuthFormField } from "./auth-form-field";
import { AuthPageTransition } from "./auth-page-transition";
import { AuthSubmitButton } from "./social-login-button";
import { AUTH_ROUTES } from "../utils/routes";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "../validations/schemas";

export function ForgotPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(data: ForgotPasswordInput) {
    setServerError(null);
    setSuccessMessage(null);
    const result = await forgotPasswordAction(data);
    if (!result.success) {
      setServerError(result.error);
    } else {
      setSuccessMessage(result.data.message);
    }
  }

  return (
    <AuthPageTransition>
      <AuthCard
        title="Forgot password?"
        description="Enter your email and we'll send reset instructions"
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
        <AuthErrorAlert message={successMessage} variant="success" />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AuthFormField
            label="Email"
            htmlFor="email"
            error={errors.email?.message}
          >
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              {...register("email")}
            />
          </AuthFormField>

          <AuthSubmitButton isLoading={isSubmitting}>
            Send reset link
          </AuthSubmitButton>
        </form>
      </AuthCard>
    </AuthPageTransition>
  );
}
