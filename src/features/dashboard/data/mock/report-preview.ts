import type { ReportPreviewData } from "../../types";

export const mockReportPreview: ReportPreviewData = {
  executiveSummary:
    "Q4 revenue grew 12.5% quarter-over-quarter, driven by enterprise upsells in the APAC region. Customer retention improved to 94%, while new client acquisition exceeded targets by 18%.",
  keyMetrics: [
    { label: "Revenue", value: "$2.4M" },
    { label: "Growth", value: "+12.5%" },
    { label: "Retention", value: "94%" },
    { label: "NPS Score", value: "72" },
  ],
  recommendations: [
    "Highlight APAC segment performance in the board deck",
    "Expand enterprise tier pricing based on upsell trends",
    "Schedule follow-up analysis for churn risk indicators",
  ],
};
