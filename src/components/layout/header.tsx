"use client";

import Link from "next/link";
import { FileBarChart } from "lucide-react";

import { AuthNav } from "@/features/auth/components/auth-nav";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/utils";

type HeaderProps = {
  className?: string;
};

export function Header({ className }: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-white/[0.06] bg-background/80 backdrop-blur-xl",
        className,
      )}
    >
      <div className="container flex h-14 max-w-7xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <FileBarChart className="h-5 w-5 text-primary" aria-hidden="true" />
          <span className="hidden sm:inline">{siteConfig.name}</span>
        </Link>
        <AuthNav variant="app" />
      </div>
    </header>
  );
}
