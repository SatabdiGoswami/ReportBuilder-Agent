import { z } from "zod";

import {
  CURRENCY_OPTIONS,
  DETAIL_OPTIONS,
  REPORT_TYPE_OPTIONS,
  TONE_OPTIONS,
} from "../config/constants";

const reportTypeValues = REPORT_TYPE_OPTIONS.map((o) => o.value);
const toneValues = TONE_OPTIONS.map((o) => o.value);
const detailValues = DETAIL_OPTIONS.map((o) => o.value);
const currencyValues = CURRENCY_OPTIONS.map((o) => o.value);

export const reportConfigSchema = z.object({
  reportType: z.enum(reportTypeValues as [string, ...string[]], {
    required_error: "Please select a report type",
  }),
  tone: z.enum(toneValues as [string, ...string[]], {
    required_error: "Please select a tone",
  }),
  detailLevel: z.enum(detailValues as [string, ...string[]], {
    required_error: "Please select detail level",
  }),
  currency: z.enum(currencyValues as [string, ...string[]], {
    required_error: "Please select a currency",
  }),
  clientName: z
    .string()
    .min(2, "Client name must be at least 2 characters")
    .max(100, "Client name is too long"),
  businessName: z
    .string()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name is too long"),
  reportPeriod: z
    .string()
    .min(2, "Report period is required")
    .max(50, "Report period is too long"),
  goalOfReport: z
    .string()
    .min(10, "Please describe the goal (at least 10 characters)")
    .max(500, "Goal is too long"),
  notesForAi: z.string().max(1000, "Notes are too long").optional(),
  targetAudience: z
    .string()
    .min(2, "Target audience is required")
    .max(100, "Target audience is too long"),
});

export type ReportConfigFormValues = z.infer<typeof reportConfigSchema>;

export const defaultReportConfigValues: ReportConfigFormValues = {
  reportType: "generic",
  tone: "professional",
  detailLevel: "detailed",
  currency: "USD",
  clientName: "",
  businessName: "",
  reportPeriod: "",
  goalOfReport: "",
  notesForAi: "",
  targetAudience: "",
};
