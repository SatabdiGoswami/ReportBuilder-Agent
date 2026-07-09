export const UPLOAD_CONSTANTS = {
  maxFileSizeBytes: 10 * 1024 * 1024,
  maxFileSizeLabel: "10 MB",
  acceptedExtensions: [".csv", ".xls", ".xlsx"] as const,
  acceptedMimeTypes: [
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ] as const,
  acceptAttribute: ".csv,.xls,.xlsx",
} as const;

export const REPORT_TYPE_OPTIONS = [
  { value: "marketing", label: "Marketing Campaign Report" },
  { value: "sales", label: "Sales Report" },
  { value: "ecommerce", label: "E-commerce Report" },
  { value: "social", label: "Social Media Report" },
  { value: "generic", label: "Generic Report" },
] as const;

export const TONE_OPTIONS = [
  { value: "professional", label: "Professional" },
  { value: "executive", label: "Executive" },
  { value: "client-friendly", label: "Client Friendly" },
] as const;

export const DETAIL_OPTIONS = [
  { value: "simple", label: "Simple" },
  { value: "detailed", label: "Detailed" },
] as const;

export const CURRENCY_OPTIONS = [
  { value: "INR", label: "INR" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
] as const;

export const WORKFLOW_STORAGE_KEY = "report-builder-workflow";
export const WORKFLOW_DATA_KEY = "report-builder-workflow-data";
export const WORKFLOW_DRAFT_KEY = "report-builder-draft";
