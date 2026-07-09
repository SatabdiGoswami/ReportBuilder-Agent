import type { ActivityItem } from "../../types";

export const mockActivities: ActivityItem[] = [
  {
    id: "act-001",
    type: "report_generated",
    title: "Report generated",
    description: "Q4 Financial Summary for Acme Corporation",
    timestamp: "2026-03-28T14:30:00Z",
  },
  {
    id: "act-002",
    type: "csv_uploaded",
    title: "CSV uploaded",
    description: "sales_data_q4.csv — 2,450 rows imported",
    timestamp: "2026-03-28T14:28:00Z",
  },
  {
    id: "act-003",
    type: "report_downloaded",
    title: "Report downloaded",
    description: "Marketing Performance — Northwind Traders",
    timestamp: "2026-03-27T11:45:00Z",
  },
  {
    id: "act-004",
    type: "report_generated",
    title: "Report generated",
    description: "Annual Review for Globex Industries",
    timestamp: "2026-03-26T16:45:00Z",
  },
  {
    id: "act-005",
    type: "account_created",
    title: "Account created",
    description: "Welcome to Report Builder Agent",
    timestamp: "2026-03-01T10:00:00Z",
  },
];
