"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui";

import { signUpAction } from "../actions/auth.actions";
import { AuthCard } from "./auth-card";
import { AuthErrorAlert } from "./auth-error-alert";
import { AuthFormField } from "./auth-form-field";
import { AuthPageTransition } from "./auth-page-transition";
import { PasswordInput } from "./password-input";
import { AuthSubmitButton, SocialLoginButton } from "./social-login-button";
import { AUTH_ROUTES } from "../utils/routes";
import { signUpSchema, type SignUpInput } from "../validations/schemas";

export function SignUpForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(data: SignUpInput) {
    setServerError(null);
    setSuccessMessage(null);
    const result = await signUpAction(data);
    if (result && !result.success) {
      setServerError(result.error);
    } else if (result?.success) {
      setSuccessMessage(result.data.message);
    }
  }

  return (
    <AuthPageTransition>
      <AuthCard
        title="Create your account"
        description="Start building reports in minutes"
        footer={
          <>
            Already have an account?{" "}
            <Link
              href={AUTH_ROUTES.login}
              className="font-medium text-primary hover:underline"
            >
              Sign in
            </Link>
          </>
        }
      >
        <AuthErrorAlert message={serverError} />
        <AuthErrorAlert message={successMessage} variant="success" />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AuthFormField
            label="Full name"
            htmlFor="name"
            error={errors.name?.message}
          >
            <Input
              id="name"
              placeholder="Jane Smith"
              autoComplete="name"
              {...register("name")}
            />
          </AuthFormField>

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

          <AuthFormField
            label="Password"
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
            label="Confirm password"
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
            Create account
          </AuthSubmitButton>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/[0.06]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">or</span>
          </div>
        </div>

        <SocialLoginButton onError={setServerError} />
      </AuthCard>
    </AuthPageTransition>
  );
}
