"use client";

import { cn } from "@/utils";

type SidebarProps = {
  className?: string;
  children?: React.ReactNode;
};

export function Sidebar({ className, children }: SidebarProps) {
  return (
    <aside
      className={cn(
        "hidden w-64 shrink-0 border-r bg-muted/20 lg:block",
        className,
      )}
    >
      <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto p-4">
        {children ?? (
          <p className="text-sm text-muted-foreground">
            Sidebar navigation placeholder
          </p>
        )}
      </div>
    </aside>
  );
}
