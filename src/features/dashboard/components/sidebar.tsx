"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { m, AnimatePresence } from "framer-motion";
import { FileBarChart, X } from "lucide-react";

import { siteConfig } from "@/lib/config/site";
import { cn } from "@/utils";

import { dashboardNavItems } from "../config/navigation";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  collapsed?: boolean;
};

export function Sidebar({ isOpen, onClose, collapsed = false }: SidebarProps) {
  const pathname = usePathname();

  const navContent = (
    <>
      <div className={cn("flex items-center gap-2.5 px-3 py-2", collapsed && "justify-center")}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
          <FileBarChart className="h-4 w-4 text-primary" />
        </div>
        {!collapsed && (
          <span className="truncate text-sm font-semibold tracking-tight">
            {siteConfig.name}
          </span>
        )}
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1" aria-label="Dashboard navigation">
        {dashboardNavItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-primary/15 font-medium text-primary shadow-glow-sm"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <m.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-lg bg-primary/10 ring-1 ring-primary/20"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <item.icon
                className={cn(
                  "relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  isActive && "text-primary",
                )}
                aria-hidden="true"
              />
              {!collapsed && (
                <span className="relative z-10 truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden h-screen shrink-0 flex-col border-r border-white/[0.06] bg-background/50 backdrop-blur-xl lg:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className="flex h-full flex-col p-3">{navContent}</div>
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={onClose}
              aria-hidden="true"
            />
            <m.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/[0.06] bg-background/95 p-4 backdrop-blur-xl lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold">Navigation</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {navContent}
            </m.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
