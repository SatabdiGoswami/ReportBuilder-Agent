export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PlanType = "free" | "starter" | "pro" | "agency";
export type ReportStatus = "draft" | "completed" | "archived";

export type Profile = {
  id: string;
  name: string | null;
  email: string;
  company_name: string | null;
  avatar_url: string | null;
  logo_url: string | null;
  brand_color: string | null;
  timezone: string | null;
  default_currency: string | null;
  default_tone: string | null;
  default_template: string | null;
  created_at: string;
  updated_at: string;
};

export type Client = {
  id: string;
  user_id: string;
  name: string;
  business_name: string;
  industry: string | null;
  brand_color: string | null;
  logo_url: string | null;
  notes: string | null;
  reports_count: number;
  created_at: string;
  updated_at: string;
};

export type ReportTemplate = {
  id: string;
  user_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  report_type: string;
  tone: string | null;
  detail_level: string | null;
  is_system: boolean;
  created_at: string;
  updated_at: string;
};

export type UploadedFile = {
  id: string;
  user_id: string;
  client_id: string | null;
  file_name: string;
  file_size: number;
  storage_path: string;
  extension: string;
  row_count: number | null;
  column_count: number | null;
  mime_type: string | null;
  created_at: string;
  updated_at: string;
};

export type Report = {
  id: string;
  user_id: string;
  client_id: string | null;
  uploaded_file_id: string | null;
  template_slug: string | null;
  title: string;
  report_type: string;
  tone: string;
  detail_level: string | null;
  status: ReportStatus;
  report_period: string | null;
  goal: string | null;
  client_name: string | null;
  business_name: string | null;
  executive_summary: string | null;
  markdown_content: string | null;
  json_payload: Json;
  insights: Json;
  recommendations: Json;
  highlights: Json;
  issues: Json;
  next_steps: Json;
  warnings: Json;
  confidence_score: number | null;
  detected_report_type: string | null;
  processing_summary: Json | null;
  generated_at: string;
  created_at: string;
  updated_at: string;
};

export type ReportMetric = {
  id: string;
  report_id: string;
  user_id: string;
  metric_key: string;
  label: string;
  value: string;
  formatted_value: string;
  unit: string | null;
  sort_order: number;
  created_at: string;
};

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "paused";

export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";

export type Subscription = {
  id: string;
  user_id: string;
  plan: PlanType;
  reports_used: number;
  monthly_limit: number;
  period_start: string;
  period_end: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: SubscriptionStatus;
  trial_end: string | null;
  storage_used_bytes: number;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

export type BillingInvoice = {
  id: string;
  user_id: string;
  stripe_invoice_id: string;
  stripe_customer_id: string | null;
  amount_due: number;
  amount_paid: number;
  currency: string;
  status: string;
  invoice_pdf_url: string | null;
  hosted_invoice_url: string | null;
  period_start: string | null;
  period_end: string | null;
  created_at: string;
};

export type Workspace = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type WorkspaceMember = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
};

export type WorkspaceInvitation = {
  id: string;
  workspace_id: string;
  email: string;
  role: WorkspaceRole;
  token: string;
  invited_by: string;
  accepted_at: string | null;
  expires_at: string;
  created_at: string;
};

export type WhiteLabelSettings = {
  id: string;
  user_id: string;
  company_name: string | null;
  logo_url: string | null;
  brand_color: string | null;
  custom_footer: string | null;
  remove_branding: boolean;
  custom_cover_url: string | null;
  report_theme: string | null;
  created_at: string;
  updated_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  metadata: Json;
  created_at: string;
};

export type AuditLog = {
  id: string;
  user_id: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Json;
  created_at: string;
};

export type ScheduledReport = {
  id: string;
  user_id: string;
  client_id: string | null;
  title: string;
  frequency: "daily" | "weekly" | "monthly";
  template_slug: string | null;
  report_type: string;
  tone: string | null;
  is_paused: boolean;
  next_run_at: string;
  last_run_at: string | null;
  google_sheet_id: string | null;
  google_sheet_range: string | null;
  created_at: string;
  updated_at: string;
};

export type GoogleConnection = {
  id: string;
  user_id: string;
  google_email: string | null;
  access_token_encrypted: string | null;
  refresh_token_encrypted: string | null;
  token_expires_at: string | null;
  scopes: string[] | null;
  created_at: string;
  updated_at: string;
};

export type ChatSession = {
  id: string;
  user_id: string;
  report_id: string | null;
  title: string | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  session_id: string;
  user_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
};

export type ReportWithMetrics = Report & {
  report_metrics: ReportMetric[];
  clients: Pick<Client, "id" | "name" | "business_name" | "brand_color" | "logo_url"> | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; email: string };
        Update: Partial<Profile>;
      };
      clients: {
        Row: Client;
        Insert: Omit<Client, "id" | "reports_count" | "created_at" | "updated_at"> & {
          id?: string;
          reports_count?: number;
        };
        Update: Partial<Client>;
      };
      report_templates: {
        Row: ReportTemplate;
        Insert: Partial<ReportTemplate> & { slug: string; name: string; report_type: string };
        Update: Partial<ReportTemplate>;
      };
      uploaded_files: {
        Row: UploadedFile;
        Insert: Omit<UploadedFile, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<UploadedFile>;
      };
      reports: {
        Row: Report;
        Insert: Omit<Report, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Report>;
      };
      report_metrics: {
        Row: ReportMetric;
        Insert: Omit<ReportMetric, "id" | "created_at"> & { id?: string };
        Update: Partial<ReportMetric>;
      };
      subscriptions: {
        Row: Subscription;
        Insert: Partial<Subscription> & { user_id: string };
        Update: Partial<Subscription>;
      };
      billing_invoices: {
        Row: BillingInvoice;
        Insert: Partial<BillingInvoice> & { user_id: string; stripe_invoice_id: string; status: string };
        Update: Partial<BillingInvoice>;
      };
      workspaces: {
        Row: Workspace;
        Insert: Partial<Workspace> & { owner_id: string; name: string; slug: string };
        Update: Partial<Workspace>;
      };
      workspace_members: {
        Row: WorkspaceMember;
        Insert: Partial<WorkspaceMember> & { workspace_id: string; user_id: string };
        Update: Partial<WorkspaceMember>;
      };
      workspace_invitations: {
        Row: WorkspaceInvitation;
        Insert: Partial<WorkspaceInvitation> & { workspace_id: string; email: string; invited_by: string };
        Update: Partial<WorkspaceInvitation>;
      };
      white_label_settings: {
        Row: WhiteLabelSettings;
        Insert: Partial<WhiteLabelSettings> & { user_id: string };
        Update: Partial<WhiteLabelSettings>;
      };
      notifications: {
        Row: Notification;
        Insert: Partial<Notification> & { user_id: string; type: string; title: string };
        Update: Partial<Notification>;
      };
      audit_logs: {
        Row: AuditLog;
        Insert: Partial<AuditLog> & { action: string };
        Update: Partial<AuditLog>;
      };
      scheduled_reports: {
        Row: ScheduledReport;
        Insert: Partial<ScheduledReport> & { user_id: string; title: string; frequency: ScheduledReport["frequency"]; next_run_at: string };
        Update: Partial<ScheduledReport>;
      };
      google_connections: {
        Row: GoogleConnection;
        Insert: Partial<GoogleConnection> & { user_id: string };
        Update: Partial<GoogleConnection>;
      };
      chat_sessions: {
        Row: ChatSession;
        Insert: Partial<ChatSession> & { user_id: string };
        Update: Partial<ChatSession>;
      };
      chat_messages: {
        Row: ChatMessage;
        Insert: Partial<ChatMessage> & { session_id: string; user_id: string; role: ChatMessage["role"]; content: string };
        Update: Partial<ChatMessage>;
      };
    };
  };
};
