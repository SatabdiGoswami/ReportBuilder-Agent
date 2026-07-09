import {
  BarChart3,
  CreditCard,
  HelpCircle,
  History,
  LayoutTemplate,
  MessageSquare,
  Settings,
  Sparkles,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const dashboardNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { label: "Generate Report", href: "/upload", icon: Sparkles },
  { label: "Report History", href: "/history", icon: History },
  { label: "Report Chat", href: "/chat", icon: MessageSquare },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Templates", href: "/templates", icon: LayoutTemplate },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Billing", href: "/billing", icon: CreditCard },
  { label: "Team", href: "/team", icon: UserCog },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Support", href: "/support", icon: HelpCircle },
];
