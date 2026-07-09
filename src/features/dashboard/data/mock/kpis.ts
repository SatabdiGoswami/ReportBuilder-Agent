import type { KpiMetric } from "../../types";

export const mockKpis: KpiMetric[] = [
  {
    id: "total-reports",
    label: "Total Reports",
    value: 128,
    description: "All-time generated reports",
    trend: { value: "+12%", direction: "up" },
    icon: "file-text",
  },
  {
    id: "reports-month",
    label: "Reports This Month",
    value: 24,
    description: "Generated in March",
    trend: { value: "+8%", direction: "up" },
    icon: "calendar",
  },
  {
    id: "clients",
    label: "Clients",
    value: 18,
    description: "Active client accounts",
    trend: { value: "+3", direction: "up" },
    icon: "users",
  },
  {
    id: "time-saved",
    label: "Time Saved",
    value: 340,
    suffix: "h",
    description: "vs. manual reporting",
    trend: { value: "+42h", direction: "up" },
    icon: "clock",
  },
];
