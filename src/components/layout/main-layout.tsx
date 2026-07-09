"use client";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { cn } from "@/utils";

type MainLayoutProps = {
  children: React.ReactNode;
  showSidebar?: boolean;
  sidebarContent?: React.ReactNode;
  className?: string;
};

export function MainLayout({
  children,
  showSidebar = false,
  sidebarContent,
  className,
}: MainLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        {showSidebar && <Sidebar>{sidebarContent}</Sidebar>}
        <main className={cn("flex flex-1 flex-col", className)}>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
