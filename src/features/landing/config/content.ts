export const landingNavLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "AI Agents", href: "#ai-agents" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

export const landingContent = {
  hero: {
    badge: "Now with multi-agent orchestration",
    headline: "Turn raw data into",
    headlineAccent: "board-ready reports",
    subheadline:
      "The AI-native report builder for teams who ship insights, not spreadsheets. Import, analyze, visualize, and export — in minutes.",
    primaryCta: "Start building free",
    secondaryCta: "Watch demo",
    stats: [
      { value: "10x", label: "Faster reporting" },
      { value: "99.9%", label: "Uptime SLA" },
      { value: "50+", label: "Enterprise teams" },
    ],
  },
  problem: {
    eyebrow: "The problem",
    title: "Reporting shouldn't take weeks",
    description:
      "Enterprise teams drown in fragmented data, manual exports, and stale dashboards. By the time a report ships, the decision window has closed.",
    pains: [
      {
        title: "Data silos everywhere",
        description:
          "CSV exports, Excel pivots, and BI tools that don't talk to each other. Every report starts from scratch.",
      },
      {
        title: "Manual, error-prone workflows",
        description:
          "Analysts spend 80% of time cleaning data and formatting slides — not delivering insights.",
      },
      {
        title: "Static outputs, stale insights",
        description:
          "PDFs and decks go stale the moment they're shared. No live connection to source data.",
      },
    ],
  },
  features: {
    eyebrow: "Platform",
    title: "Everything you need to ship reports",
    description:
      "A unified workspace for data import, AI analysis, visualization, and enterprise-grade export.",
    items: [
      {
        icon: "upload" as const,
        title: "Universal data import",
        description:
          "Drag-and-drop CSV, Excel, and API connectors. Auto-detect schemas and validate on ingest.",
      },
      {
        icon: "sparkles" as const,
        title: "AI-powered analysis",
        description:
          "Natural language queries over your data. Surface trends, anomalies, and narratives instantly.",
      },
      {
        icon: "chart" as const,
        title: "Live visualizations",
        description:
          "Interactive charts that update in real-time. Export to PDF, PowerPoint, or embed anywhere.",
      },
      {
        icon: "shield" as const,
        title: "Enterprise security",
        description:
          "SOC 2 Type II, SSO, row-level security, and audit logs. Your data never trains our models.",
      },
      {
        icon: "users" as const,
        title: "Team collaboration",
        description:
          "Comments, version history, and approval workflows. Ship reports with confidence.",
      },
      {
        icon: "zap" as const,
        title: "Scheduled delivery",
        description:
          "Automate report generation and delivery to Slack, email, or your data warehouse.",
      },
    ],
  },
  howItWorks: {
    eyebrow: "How it works",
    title: "From data to decision in four steps",
    description: "No code required. No consultants needed.",
    steps: [
      {
        step: "01",
        title: "Connect your data",
        description:
          "Upload files or connect Supabase, Snowflake, or your REST API. We handle schema mapping.",
      },
      {
        step: "02",
        title: "Ask in plain English",
        description:
          "Describe the report you need. Our AI agents analyze, segment, and structure findings.",
      },
      {
        step: "03",
        title: "Refine & collaborate",
        description:
          "Edit charts, add commentary, and loop in stakeholders with real-time collaboration.",
      },
      {
        step: "04",
        title: "Ship anywhere",
        description:
          "Export polished PDFs, schedule recurring delivery, or embed live dashboards.",
      },
    ],
  },
  aiAgents: {
    eyebrow: "AI Agents",
    title: "Specialized agents that work together",
    description:
      "Not one generic chatbot — a coordinated team of agents, each expert in their domain.",
    agents: [
      {
        name: "Data Agent",
        role: "Ingestion & validation",
        description: "Cleans, normalizes, and validates incoming datasets with schema intelligence.",
        color: "from-violet-500/20 to-purple-600/10",
      },
      {
        name: "Analysis Agent",
        role: "Insights & trends",
        description: "Runs statistical analysis, detects anomalies, and surfaces key narratives.",
        color: "from-blue-500/20 to-cyan-600/10",
      },
      {
        name: "Visual Agent",
        role: "Charts & layout",
        description: "Selects optimal chart types and composes publication-ready visual layouts.",
        color: "from-emerald-500/20 to-teal-600/10",
      },
      {
        name: "Export Agent",
        role: "PDF & delivery",
        description: "Renders pixel-perfect PDFs and orchestrates scheduled report delivery.",
        color: "from-amber-500/20 to-orange-600/10",
      },
    ],
  },
  pricing: {
    eyebrow: "Pricing",
    title: "Plans that scale with your team",
    description: "Start free. Upgrade when you're ready. No hidden fees.",
    tiers: [
      {
        name: "Starter",
        price: "$0",
        period: "forever",
        description: "For individuals exploring AI-powered reporting.",
        features: [
          "5 reports per month",
          "CSV & Excel import",
          "Basic AI analysis",
          "PDF export",
          "Community support",
        ],
        cta: "Get started",
        highlighted: false,
      },
      {
        name: "Pro",
        price: "$49",
        period: "/month",
        description: "For teams shipping reports every week.",
        features: [
          "Unlimited reports",
          "All data connectors",
          "Multi-agent AI suite",
          "Team collaboration",
          "Scheduled delivery",
          "Priority support",
        ],
        cta: "Start free trial",
        highlighted: true,
      },
      {
        name: "Enterprise",
        price: "Custom",
        period: "",
        description: "For organizations with advanced security needs.",
        features: [
          "Everything in Pro",
          "SSO & SAML",
          "Dedicated infrastructure",
          "Custom AI agents",
          "SLA & audit logs",
          "Dedicated CSM",
        ],
        cta: "Contact sales",
        highlighted: false,
      },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Frequently asked questions",
    items: [
      {
        question: "How does the AI handle my data?",
        answer:
          "Your data is processed in isolated environments and never used to train our models. Enterprise plans include dedicated infrastructure with SOC 2 Type II compliance.",
      },
      {
        question: "What file formats do you support?",
        answer:
          "We support CSV, Excel (.xlsx), JSON, and direct API connections to Supabase, Snowflake, BigQuery, and custom REST endpoints.",
      },
      {
        question: "Can I customize the AI agents?",
        answer:
          "Pro users can configure agent behavior and prompts. Enterprise customers get fully custom agents trained on their reporting standards and brand guidelines.",
      },
      {
        question: "Is there a free trial for Pro?",
        answer:
          "Yes — 14 days free, no credit card required. You get full access to multi-agent AI, team collaboration, and scheduled delivery.",
      },
      {
        question: "How does pricing work for large teams?",
        answer:
          "Pro is per-seat. Enterprise pricing is based on usage, security requirements, and support level. Contact sales for a custom quote.",
      },
    ],
  },
  cta: {
    title: "Ready to ship your first report?",
    description:
      "Join 50+ enterprise teams who replaced weeks of manual work with minutes of AI-powered insight.",
    primaryCta: "Start building free",
    secondaryCta: "Talk to sales",
  },
  footer: {
    tagline: "AI-native reporting for modern teams.",
    columns: [
      {
        title: "Product",
        links: [
          { label: "Features", href: "#features" },
          { label: "Pricing", href: "#pricing" },
          { label: "AI Agents", href: "#ai-agents" },
          { label: "Changelog", href: "#" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About", href: "#" },
          { label: "Blog", href: "#" },
          { label: "Careers", href: "#" },
          { label: "Contact", href: "#" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy", href: "#" },
          { label: "Terms", href: "#" },
          { label: "Security", href: "#" },
          { label: "SOC 2", href: "#" },
        ],
      },
    ],
  },
} as const;
