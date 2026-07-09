"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";

import { Button, Skeleton } from "@/components/ui";
import { cn } from "@/utils";

import { useAuth } from "../hooks/use-auth";
import { AUTH_ROUTES } from "../utils/routes";

type AuthNavProps = {
  className?: string;
  variant?: "landing" | "app";
};

export function AuthNav({ className, variant = "landing" }: AuthNavProps) {
  const { user, profile, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-24" />
      </div>
    );
  }

  if (user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Button
          variant={variant === "landing" ? "ghost" : "ghost"}
          size="sm"
          asChild
        >
          <Link href={AUTH_ROUTES.dashboard}>Dashboard</Link>
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/settings">
            {profile?.name ? profile.name.split(" ")[0] : "Profile"}
          </Link>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut()}
          className="border-premium"
        >
          Logout
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button variant="ghost" size="sm" asChild>
        <Link href={AUTH_ROUTES.login}>Sign in</Link>
      </Button>
      <Button size="sm" asChild>
        <Link href={AUTH_ROUTES.signup}>Get started</Link>
      </Button>
    </div>
  );
}

export function AuthNavMobile({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const { user, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex flex-col gap-2">
        <Button variant="outline" asChild onClick={onNavigate}>
          <Link href={AUTH_ROUTES.dashboard}>Dashboard</Link>
        </Button>
        <Button variant="outline" asChild onClick={onNavigate}>
          <Link href="/settings">Profile</Link>
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            onNavigate?.();
            void signOut();
          }}
        >
          Logout
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline" asChild onClick={onNavigate}>
        <Link href={AUTH_ROUTES.login}>Sign in</Link>
      </Button>
      <Button asChild onClick={onNavigate}>
        <Link href={AUTH_ROUTES.signup}>Get started</Link>
      </Button>
    </div>
  );
}
