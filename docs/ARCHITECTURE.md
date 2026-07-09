# Architecture

## Overview

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Next.js    │────▶│  API Routes  │────▶│  Supabase   │
│  App Router │     │  (Server)    │     │  PostgreSQL │
└─────────────┘     └──────────────┘     └─────────────┘
       │                    │                    │
       │                    ├────▶ Stripe       │
       │                    ├────▶ OpenAI        │
       │                    ├────▶ Resend        │
       │                    └────▶ Google OAuth  │
       ▼
┌─────────────┐
│  React UI   │
│  (Client)   │
└─────────────┘
```

## Layers

| Layer | Path | Responsibility |
|-------|------|----------------|
| Routes | `src/app/` | Pages and API endpoints |
| Features | `src/features/` | UI components, hooks per domain |
| Services | `src/services/` | Business logic, external APIs |
| Repositories | `src/repositories/` | Database access |
| Lib | `src/lib/` | Config, billing, security, PDF |

## Data Flow — Report Generation

1. User uploads CSV/Excel → `file-parser` + `clean-data`
2. `schema-detector` identifies report type
3. `metric-engine` calculates KPIs (deterministic, no AI)
4. `insight-engine` generates rule-based insights
5. AI agents explain metrics only (never calculate)
6. Report saved to Supabase, usage incremented via DB trigger
7. Notification created, optional email sent

## Billing Flow

1. User selects plan → Stripe Checkout session
2. Webhook updates `subscriptions` table
3. `invoice.paid` resets monthly usage
4. Customer Portal handles upgrades/downgrades/cancel

## Security

- RLS on all Supabase tables
- Rate limiting in middleware (120 req/min per IP)
- CSP, XSS, CSRF headers
- Input sanitization on uploads
- Server-side only: Stripe, OpenAI, email

## Folder Structure

```
src/
├── app/                 # Routes + API
│   ├── (dashboard)/     # Protected pages
│   └── api/             # REST endpoints
├── features/            # Domain UI modules
├── services/            # Business logic
├── repositories/        # Data access
├── lib/                 # Shared utilities
├── components/          # Shared UI
└── types/               # TypeScript types

supabase/migrations/     # SQL schema
e2e/                     # Playwright tests
docs/                    # Documentation
```
