import type { QuickAction } from "../../types";

export const mockQuickActions: QuickAction[] = [
  {
    id: "upload-csv",
    title: "Upload CSV",
    description: "Import client data to start a new report",
    href: "/upload",
    icon: "upload",
  },
  {
    id: "create-report",
    title: "Create Report",
    description: "Generate a new AI-powered client report",
    href: "/upload",
    icon: "sparkles",
  },
  {
    id: "import-sample",
    title: "Import Sample Data",
    description: "Explore with pre-built demo datasets",
    href: "/templates",
    icon: "database",
  },
  {
    id: "view-templates",
    title: "View Templates",
    description: "Browse report templates and layouts",
    href: "/templates",
    icon: "layout",
  },
];
