import { env } from "@/lib/config/env";

export const siteConfig = {
  name: "Report Builder Agent",
  description:
    "AI-powered report builder with data import, visualization, and PDF export.",
  url: env.NEXT_PUBLIC_APP_URL,
  links: {
    github: "https://github.com",
  },
} as const;

export type SiteConfig = typeof siteConfig;
