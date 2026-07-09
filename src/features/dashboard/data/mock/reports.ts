import type { Report } from "../../types";

export const mockReports: Report[] = [
  {
    id: "rpt-001",
    client: "Acme Corporation",
    reportType: "Q4 Financial Summary",
    generatedAt: "2026-03-28T14:30:00Z",
    status: "completed",
  },
  {
    id: "rpt-002",
    client: "Northwind Traders",
    reportType: "Marketing Performance",
    generatedAt: "2026-03-27T09:15:00Z",
    status: "completed",
  },
  {
    id: "rpt-003",
    client: "Globex Industries",
    reportType: "Annual Review",
    generatedAt: "2026-03-26T16:45:00Z",
    status: "processing",
  },
  {
    id: "rpt-004",
    client: "Stark Ventures",
    reportType: "Client Onboarding",
    generatedAt: "2026-03-25T11:00:00Z",
    status: "draft",
  },
  {
    id: "rpt-005",
    client: "Wayne Enterprises",
    reportType: "Risk Assessment",
    generatedAt: "2026-03-24T08:20:00Z",
    status: "completed",
  },
];

export const emptyReports: Report[] = [];
