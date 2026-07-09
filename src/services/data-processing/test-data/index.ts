export const TEST_DATA_FILES = [
  {
    name: "marketing.csv",
    path: "/test-data/marketing.csv",
    reportType: "marketing",
    description: "Campaign performance with spend, clicks, impressions, and leads",
  },
  {
    name: "sales.csv",
    path: "/test-data/sales.csv",
    reportType: "sales",
    description: "Product sales with revenue, orders, units, and profit",
  },
  {
    name: "social.csv",
    path: "/test-data/social.csv",
    reportType: "social",
    description: "Social media posts with reach, likes, comments, and shares",
  },
] as const;
