-- ============================================================
-- Core schema: clients, files, reports, metrics, templates, subscriptions
-- ============================================================

-- Extend profiles with workspace settings
alter table public.profiles
  add column if not exists company_name text,
  add column if not exists avatar_url text,
  add column if not exists logo_url text,
  add column if not exists brand_color text default '#6366f1',
  add column if not exists timezone text default 'UTC',
  add column if not exists default_currency text default 'USD',
  add column if not exists default_tone text default 'professional',
  add column if not exists default_template text default 'weekly-marketing',
  add column if not exists updated_at timestamptz default timezone('utc', now()) not null;

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================
-- Clients
-- ============================================================
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  business_name text not null,
  industry text,
  brand_color text default '#6366f1',
  logo_url text,
  notes text,
  reports_count integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists clients_user_id_idx on public.clients(user_id);
create index if not exists clients_name_idx on public.clients(user_id, name);

drop trigger if exists clients_updated_at on public.clients;
create trigger clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

alter table public.clients enable row level security;

create policy "Users manage own clients"
  on public.clients for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- Report templates (system + user)
-- ============================================================
create table if not exists public.report_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  report_type text not null,
  tone text default 'professional',
  detail_level text default 'detailed',
  is_system boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (slug, user_id)
);

create unique index if not exists report_templates_system_slug_idx
  on public.report_templates (slug) where is_system = true;

create index if not exists report_templates_user_id_idx on public.report_templates(user_id);
create index if not exists report_templates_slug_idx on public.report_templates(slug);

drop trigger if exists report_templates_updated_at on public.report_templates;
create trigger report_templates_updated_at
  before update on public.report_templates
  for each row execute function public.set_updated_at();

alter table public.report_templates enable row level security;

create policy "Anyone can read system templates"
  on public.report_templates for select
  using (is_system = true or auth.uid() = user_id);

create policy "Users manage own templates"
  on public.report_templates for insert
  with check (auth.uid() = user_id and is_system = false);

create policy "Users update own templates"
  on public.report_templates for update
  using (auth.uid() = user_id and is_system = false);

create policy "Users delete own templates"
  on public.report_templates for delete
  using (auth.uid() = user_id and is_system = false);

-- Seed system templates
insert into public.report_templates (slug, name, description, report_type, tone, is_system, user_id)
values
  ('weekly-marketing', 'Weekly Marketing', 'Weekly campaign performance snapshot', 'marketing', 'professional', true, null),
  ('monthly-marketing', 'Monthly Marketing', 'Monthly marketing ROI and channel analysis', 'marketing', 'executive', true, null),
  ('sales-summary', 'Sales Summary', 'Revenue, orders, and product performance', 'sales', 'professional', true, null),
  ('social-media', 'Social Media', 'Engagement, reach, and content performance', 'social', 'client-friendly', true, null),
  ('lead-generation', 'Lead Generation', 'Lead funnel and conversion metrics', 'marketing', 'detailed', true, null),
  ('founder-summary', 'Founder Summary', 'Executive overview for founders', 'generic', 'executive', true, null)
on conflict do nothing;

-- ============================================================
-- Uploaded files
-- ============================================================
create table if not exists public.uploaded_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  file_name text not null,
  file_size bigint not null default 0,
  storage_path text not null,
  extension text not null,
  row_count integer default 0,
  column_count integer default 0,
  mime_type text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists uploaded_files_user_id_idx on public.uploaded_files(user_id);
create index if not exists uploaded_files_client_id_idx on public.uploaded_files(client_id);

drop trigger if exists uploaded_files_updated_at on public.uploaded_files;
create trigger uploaded_files_updated_at
  before update on public.uploaded_files
  for each row execute function public.set_updated_at();

alter table public.uploaded_files enable row level security;

create policy "Users manage own files"
  on public.uploaded_files for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- Reports
-- ============================================================
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  uploaded_file_id uuid references public.uploaded_files(id) on delete set null,
  template_slug text,
  title text not null,
  report_type text not null,
  tone text not null default 'professional',
  detail_level text default 'detailed',
  status text not null default 'completed' check (status in ('draft', 'completed', 'archived')),
  report_period text,
  goal text,
  client_name text,
  business_name text,
  executive_summary text,
  markdown_content text,
  json_payload jsonb not null default '{}',
  insights jsonb not null default '[]',
  recommendations jsonb not null default '[]',
  highlights jsonb not null default '[]',
  issues jsonb not null default '[]',
  next_steps jsonb not null default '[]',
  warnings jsonb not null default '[]',
  confidence_score numeric(5,4),
  detected_report_type text,
  processing_summary jsonb,
  generated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists reports_user_id_idx on public.reports(user_id);
create index if not exists reports_client_id_idx on public.reports(client_id);
create index if not exists reports_status_idx on public.reports(user_id, status);
create index if not exists reports_type_idx on public.reports(user_id, report_type);
create index if not exists reports_created_at_idx on public.reports(user_id, created_at desc);

drop trigger if exists reports_updated_at on public.reports;
create trigger reports_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

alter table public.reports enable row level security;

create policy "Users manage own reports"
  on public.reports for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- Report metrics
-- ============================================================
create table if not exists public.report_metrics (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  metric_key text not null,
  label text not null,
  value text not null,
  formatted_value text not null,
  unit text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists report_metrics_report_id_idx on public.report_metrics(report_id);
create index if not exists report_metrics_user_id_idx on public.report_metrics(user_id);

alter table public.report_metrics enable row level security;

create policy "Users manage own report metrics"
  on public.report_metrics for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- Subscriptions (payment-ready, no billing yet)
-- ============================================================
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'starter', 'pro', 'agency')),
  reports_used integer not null default 0,
  monthly_limit integer not null default 5,
  period_start timestamptz not null default timezone('utc', now()),
  period_end timestamptz not null default (timezone('utc', now()) + interval '1 month'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);

drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

create policy "Users view own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Users update own subscription"
  on public.subscriptions for update
  using (auth.uid() = user_id);

-- Auto-create free subscription on signup
create or replace function public.handle_new_user_subscription()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.subscriptions (user_id, plan, monthly_limit)
  values (new.id, 'free', 5)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_subscription on auth.users;
create trigger on_auth_user_subscription
  after insert on auth.users
  for each row execute function public.handle_new_user_subscription();

-- Increment client reports_count
create or replace function public.increment_client_reports_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.client_id is not null then
    update public.clients
    set reports_count = reports_count + 1
    where id = new.client_id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_report_created on public.reports;
create trigger on_report_created
  after insert on public.reports
  for each row execute function public.increment_client_reports_count();

-- Increment subscription usage
create or replace function public.increment_subscription_usage()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.subscriptions
  set reports_used = reports_used + 1
  where user_id = new.user_id;
  return new;
end;
$$;

drop trigger if exists on_report_usage on public.reports;
create trigger on_report_usage
  after insert on public.reports
  for each row execute function public.increment_subscription_usage();
