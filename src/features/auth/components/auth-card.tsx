import type { ReactNode } from "react";
import Link from "next/link";
import { FileBarChart } from "lucide-react";

import { siteConfig } from "@/lib/config/site";
import { cn } from "@/utils";

type AuthCardProps = {
  children: ReactNode;
  title: string;
  description?: string;
  footer?: ReactNode;
  className?: string;
};

export function AuthCard({
  children,
  title,
  description,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div className={cn("glass-panel rounded-2xl p-6 sm:p-8", className)}>
      <Link
        href="/"
        className="mb-6 flex items-center justify-center gap-2 font-semibold tracking-tight"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
          <FileBarChart className="h-4 w-4 text-primary" />
        </div>
        <span>{siteConfig.name}</span>
      </Link>

      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {children}

      {footer && (
        <div className="mt-6 border-t border-white/[0.06] pt-6 text-center text-sm text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );
}
