-- ============================================================
-- Commercial SaaS: billing, teams, notifications, audit, etc.
-- ============================================================

-- Extend subscriptions for Stripe
alter table public.subscriptions
  add column if not exists stripe_customer_id text unique,
  add column if not exists stripe_subscription_id text unique,
  add column if not exists subscription_status text default 'active'
    check (subscription_status in ('active', 'trialing', 'past_due', 'canceled', 'incomplete', 'paused')),
  add column if not exists trial_end timestamptz,
  add column if not exists storage_used_bytes bigint not null default 0,
  add column if not exists cancel_at_period_end boolean not null default false;

create index if not exists subscriptions_stripe_customer_idx on public.subscriptions(stripe_customer_id);
create index if not exists subscriptions_stripe_sub_idx on public.subscriptions(stripe_subscription_id);

-- Billing invoices (synced from Stripe webhooks)
create table if not exists public.billing_invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_invoice_id text not null unique,
  stripe_customer_id text,
  amount_due integer not null default 0,
  amount_paid integer not null default 0,
  currency text not null default 'usd',
  status text not null,
  invoice_pdf_url text,
  hosted_invoice_url text,
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists billing_invoices_user_id_idx on public.billing_invoices(user_id);

alter table public.billing_invoices enable row level security;

create policy "Users view own invoices"
  on public.billing_invoices for select
  using (auth.uid() = user_id);

-- Workspaces (Agency teams)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists workspaces_owner_id_idx on public.workspaces(owner_id);

drop trigger if exists workspaces_updated_at on public.workspaces;
create trigger workspaces_updated_at
  before update on public.workspaces
  for each row execute function public.set_updated_at();

alter table public.workspaces enable row level security;

create type public.workspace_role as enum ('owner', 'admin', 'editor', 'viewer');

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.workspace_role not null default 'viewer',
  created_at timestamptz not null default timezone('utc', now()),
  unique (workspace_id, user_id)
);

create index if not exists workspace_members_user_id_idx on public.workspace_members(user_id);
create index if not exists workspace_members_workspace_id_idx on public.workspace_members(workspace_id);

alter table public.workspace_members enable row level security;

create policy "Members view workspace membership"
  on public.workspace_members for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspace_members.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "Owners and admins manage members"
  on public.workspace_members for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspace_members.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('owner', 'admin')
    )
  );

create policy "Members view workspaces"
  on public.workspaces for select
  using (
    auth.uid() = owner_id
    or exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspaces.id and wm.user_id = auth.uid()
    )
  );

create policy "Owners manage workspaces"
  on public.workspaces for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Invitations
create table if not exists public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null,
  role public.workspace_role not null default 'viewer',
  token text not null unique default encode(gen_random_bytes(32), 'hex'),
  invited_by uuid not null references auth.users(id) on delete cascade,
  accepted_at timestamptz,
  expires_at timestamptz not null default (timezone('utc', now()) + interval '7 days'),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists workspace_invitations_email_idx on public.workspace_invitations(email);
create index if not exists workspace_invitations_token_idx on public.workspace_invitations(token);

alter table public.workspace_invitations enable row level security;

create policy "Admins manage invitations"
  on public.workspace_invitations for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspace_invitations.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('owner', 'admin')
    )
  );

-- White label settings (Agency)
create table if not exists public.white_label_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  company_name text,
  logo_url text,
  brand_color text default '#6366f1',
  custom_footer text,
  remove_branding boolean not null default false,
  custom_cover_url text,
  report_theme text default 'default',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists white_label_updated_at on public.white_label_settings;
create trigger white_label_updated_at
  before update on public.white_label_settings
  for each row execute function public.set_updated_at();

alter table public.white_label_settings enable row level security;

create policy "Users manage own white label"
  on public.white_label_settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  metadata jsonb default '{}',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists notifications_user_id_idx on public.notifications(user_id, created_at desc);
create index if not exists notifications_unread_idx on public.notifications(user_id) where read_at is null;

alter table public.notifications enable row level security;

create policy "Users manage own notifications"
  on public.notifications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Audit logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text,
  resource_id text,
  ip_address text,
  user_agent text,
  metadata jsonb default '{}',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists audit_logs_user_id_idx on public.audit_logs(user_id, created_at desc);
create index if not exists audit_logs_action_idx on public.audit_logs(action);

alter table public.audit_logs enable row level security;

create policy "Users view own audit logs"
  on public.audit_logs for select
  using (auth.uid() = user_id);

-- Scheduled reports
create table if not exists public.scheduled_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly')),
  template_slug text,
  report_type text not null default 'marketing',
  tone text default 'professional',
  is_paused boolean not null default false,
  next_run_at timestamptz not null,
  last_run_at timestamptz,
  google_sheet_id text,
  google_sheet_range text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists scheduled_reports_user_id_idx on public.scheduled_reports(user_id);
create index if not exists scheduled_reports_next_run_idx on public.scheduled_reports(next_run_at) where is_paused = false;

drop trigger if exists scheduled_reports_updated_at on public.scheduled_reports;
create trigger scheduled_reports_updated_at
  before update on public.scheduled_reports
  for each row execute function public.set_updated_at();

alter table public.scheduled_reports enable row level security;

create policy "Users manage own schedules"
  on public.scheduled_reports for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Google OAuth connections
create table if not exists public.google_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  google_email text,
  access_token_encrypted text,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  scopes text[],
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists google_connections_updated_at on public.google_connections;
create trigger google_connections_updated_at
  before update on public.google_connections
  for each row execute function public.set_updated_at();

alter table public.google_connections enable row level security;

create policy "Users manage own google connection"
  on public.google_connections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Chat sessions
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  report_id uuid references public.reports(id) on delete set null,
  title text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists chat_sessions_user_id_idx on public.chat_sessions(user_id);

drop trigger if exists chat_sessions_updated_at on public.chat_sessions;
create trigger chat_sessions_updated_at
  before update on public.chat_sessions
  for each row execute function public.set_updated_at();

alter table public.chat_sessions enable row level security;

create policy "Users manage own chat sessions"
  on public.chat_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists chat_messages_session_id_idx on public.chat_messages(session_id, created_at);

alter table public.chat_messages enable row level security;

create policy "Users manage own chat messages"
  on public.chat_messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Monthly usage reset function
create or replace function public.reset_subscription_usage(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan text;
  v_limit integer;
begin
  select plan into v_plan from subscriptions where user_id = p_user_id;
  v_limit := case v_plan
    when 'starter' then 25
    when 'pro' then 100
    when 'agency' then 500
    else 5
  end;
  update subscriptions
  set reports_used = 0,
      monthly_limit = v_limit,
      period_start = timezone('utc', now()),
      period_end = timezone('utc', now()) + interval '1 month'
  where user_id = p_user_id;
end;
$$;
