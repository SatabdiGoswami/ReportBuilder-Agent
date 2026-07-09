# Deployment Guide

## Vercel

### 1. Prerequisites

- Supabase project with migrations applied
- Stripe account with products/prices created
- Resend account with verified domain
- (Optional) Google Cloud OAuth credentials
- (Optional) Sentry project

### 2. Deploy

```bash
vercel --prod
```

Or connect GitHub repo for automatic deploys on push to `main`.

### 3. Environment Variables

Set all variables from `.env.example` in Vercel project settings.

### 4. Stripe Webhook

1. Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Events: `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`
4. Copy signing secret to `STRIPE_WEBHOOK_SECRET`

### 5. Vercel Cron

Add to `vercel.json`:

```json
{
  "crons": [{
    "path": "/api/cron",
    "schedule": "0 6 * * *"
  }]
}
```

Set `CRON_SECRET` and configure the cron job to send:
`Authorization: Bearer <CRON_SECRET>`

### 6. Custom Domain

Vercel → Settings → Domains → Add your domain.

Update `NEXT_PUBLIC_APP_URL` to production URL.

### 7. Supabase Production

1. Run all migrations on production database
2. Enable RLS policies (included in migrations)
3. Configure storage buckets (`uploads`, `logos`)
4. Set auth redirect URLs to include production domain

### 8. Post-Deploy Checklist

- [ ] Sign up / login works
- [ ] Stripe checkout completes
- [ ] Webhook updates subscription
- [ ] Report generation respects limits
- [ ] Emails send (or log when Resend not configured)
- [ ] Cron resets usage monthly
