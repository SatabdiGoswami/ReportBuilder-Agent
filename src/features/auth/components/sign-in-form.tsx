"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui";

import { signInAction } from "../actions/auth.actions";
import { AuthCard } from "./auth-card";
import { AuthErrorAlert } from "./auth-error-alert";
import { AuthFormField } from "./auth-form-field";
import { AuthPageTransition } from "./auth-page-transition";
import { PasswordInput } from "./password-input";
import { AuthSubmitButton, SocialLoginButton } from "./social-login-button";
import { AUTH_ROUTES } from "../utils/routes";
import { signInSchema, type SignInInput } from "../validations/schemas";

type SignInFormProps = {
  redirectTo?: string;
};

export function SignInForm({ redirectTo }: SignInFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(data: SignInInput) {
    setServerError(null);
    const result = await signInAction(data, redirectTo);
    if (result && !result.success) {
      setServerError(result.error);
    }
  }

  return (
    <AuthPageTransition>
      <AuthCard
        title="Welcome back"
        description="Sign in to your account to continue"
        footer={
          <>
            Don&apos;t have an account?{" "}
            <Link
              href={AUTH_ROUTES.signup}
              className="font-medium text-primary hover:underline"
            >
              Sign up
            </Link>
          </>
        }
      >
        <AuthErrorAlert message={serverError} />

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

          <AuthFormField
            label="Password"
            htmlFor="password"
            error={errors.password?.message}
          >
            <PasswordInput
              id="password"
              placeholder="••••••••"
              autoComplete="current-password"
              {...register("password")}
            />
          </AuthFormField>

          <div className="flex justify-end">
            <Link
              href={AUTH_ROUTES.forgotPassword}
              className="text-xs text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <AuthSubmitButton isLoading={isSubmitting}>
            Sign in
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
