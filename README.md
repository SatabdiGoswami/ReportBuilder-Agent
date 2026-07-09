# Report Builder Agent

Commercial SaaS platform for AI-powered client reports from CSV/Excel data.

## Features

- **Report generation** — Upload data, configure tone/type, get AI-written reports with verified metrics
- **Stripe billing** — Free, Starter, Pro, Agency plans with checkout, portal, webhooks, invoices
- **Usage limits** — Monthly report quotas, storage limits, upgrade prompts
- **Team workspaces** — Invite members with Owner/Admin/Editor/Viewer roles (Agency/Pro)
- **White-label PDFs** — Custom branding for Agency plans
- **Report Chat** — Ask questions about reports using stored metrics only
- **Google Sheets** — OAuth import (configure Google Cloud credentials)
- **Scheduled reports** — Daily/weekly/monthly with email notifications
- **Resend emails** — Welcome, invoices, team invites, report ready
- **Notifications** — In-app notification center
- **Global search** — Clients, reports, templates, metrics
- **Audit logs** — Track key user actions
- **Security** — Rate limiting, CSP, XSS sanitization, secure headers

## Stack

Next.js 15 · TypeScript · Tailwind · Supabase · Stripe · Resend · OpenAI · Vercel

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Environment Variables

See `.env.example` for the full list. Required for core functionality:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase access |
| `OPENAI_API_KEY` | AI report generation |
| `NEXT_PUBLIC_APP_URL` | App URL (e.g. `http://localhost:3000`) |

Optional for commercial features:

| Variable | Description |
|----------|-------------|
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret |
| `STRIPE_PRICE_STARTER/PRO/AGENCY` | Stripe price IDs |
| `RESEND_API_KEY` | Resend email API key |
| `RESEND_FROM_EMAIL` | Sender email address |
| `GOOGLE_CLIENT_ID/SECRET` | Google Sheets OAuth |
| `CRON_SECRET` | Secures `/api/cron` endpoint |
| `SENTRY_DSN` | Error tracking |

## Database

Apply migrations in order:

```bash
supabase db push
# or run SQL files in supabase/migrations/
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright E2E tests |

## Deployment (Vercel)

1. Connect repository to Vercel
2. Set all environment variables
3. Configure Stripe webhook: `https://yourdomain.com/api/webhooks/stripe`
4. Add Vercel Cron for `/api/cron` with `Authorization: Bearer <CRON_SECRET>`
5. Apply Supabase migrations to production database

See `docs/DEPLOYMENT.md` and `docs/ARCHITECTURE.md` for details.

## License

Private — All rights reserved.
