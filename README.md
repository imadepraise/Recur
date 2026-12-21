# Recur — Midnight Luxe

Responsive subscription manager starter with the Midnight Luxe theme and the Supabase v2 foundation included.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`. Fill in the Supabase project URL and publishable key in `.env.local`.

## Supabase database setup

In Supabase Dashboard → SQL Editor, run `supabase/migrations/0001_recur_core.sql` on a fresh Recur schema. If these tables already exist, inspect the database before applying. See `docs/ADMIN_SETUP.md` for assigning the first admin account and `docs/ARCHITECTURE.md` for the platform design.

The current dashboard still uses browser localStorage for its sample subscription UI. Supabase authentication and database helpers/schema are included but are not yet wired into the dashboard.

## KeepAlive endpoint

The project includes `GET /api/keep-alive`. After deployment, its URL will be `https://YOUR-DEPLOYMENT.vercel.app/api/keep-alive`. It performs a lightweight read against the Supabase `services` table and returns a health result. `vercel.json` schedules a daily Vercel Cron request at 09:00 UTC.

Optionally set `CRON_SECRET` in Vercel Environment Variables to require `Authorization: Bearer <CRON_SECRET>` on the endpoint. If set, external uptime monitors must send the same header. Do not paste secrets into public URLs.

**Important:** This endpoint confirms reachability and creates a real database read. It does not guarantee that a Supabase Free project will avoid inactivity pausing; Supabase controls that policy. Monitor the endpoint and use a paid plan if continuous production availability becomes essential.

## Security

- Never expose Supabase secret/service-role keys in browser code or `NEXT_PUBLIC_` variables.
- RLS is enabled by the migration for user-owned data.
- Admin roles must be assigned only through a trusted project-owner procedure.
- Automated subscription discoveries remain pending until the user confirms them.
- LinkWatch proposed URLs require admin verification before publication.

## Subscription service picker and brand icons

The Add Subscription form includes a searchable catalogue of common subscription services. Typing filters the catalogue; choosing a suggestion fills in the service name and category. Users can still enter a service manually when it is not listed. Recognized services are saved with a service ID so the matching logo can be shown consistently in the subscription list and upcoming payments.

Brand marks are fetched as SVGs from the Simple Icons CDN where an icon is available. A small number of services use their official website favicon as a fallback source. These images load over the internet; custom services without a recognized match use a generic app symbol rather than an initial badge.

## Billing calendar and spending analytics

The dashboard now includes a month-by-month billing calendar. It projects active subscription renewals from each saved next-payment date and billing cycle (weekly, monthly, or yearly), lets users move between months, and shows the selected day's scheduled payments. Paused subscriptions are excluded from calendar projections.

Spending insights include a six-month scheduled-payment projection and a monthly category breakdown. NGN values are shown separately; other currencies are excluded from NGN totals instead of being converted using an assumed exchange rate. These are estimates based on the user's saved billing dates and cycles, not bank transaction data.

## Renewal reminders and duplicate review

The Settings section now lets a user request browser notification permission and choose a 1-, 3-, or 7-day reminder window. When the dashboard is open and permission is granted, Recur checks active subscriptions and sends a browser notification for renewals inside that window. A local per-subscription/date/day key prevents repeated notifications during the same day.

The same section flags possible duplicate entries by known service identity or normalized custom service name. This is a review aid only: two entries for the same service may be separate plans, so Recur never deletes or merges them automatically.

**Current limitation:** reminders are evaluated while the dashboard is open in a browser that supports notifications. They are not background push notifications and will not reliably fire while the browser is closed. Reliable background reminders require a push subscription, service worker, server-side scheduler, and user authentication. Notification preferences and subscription data remain local to the current browser in this version.


## Recur Assistant

The dashboard includes an AI subscription assistant. To enable responses, set `OPENAI_API_KEY` in your local `.env.local` and in your hosting provider's server-side environment variables. Optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). Never expose this key in a `NEXT_PUBLIC_` variable or commit it to source control. The assistant receives the subscription records currently stored in the browser so it can answer questions about renewals and spending.

The footer credits the product as **Built by Imade Praise**. A visible attribution helps establish authorship but is not, by itself, legal protection against copying; keep dated source history and consider appropriate intellectual-property registration or legal advice for formal protection.

## Avatar studio

The profile area includes a lightweight, layered SVG avatar editor. Users can choose a character presentation, skin tone, hairstyle, hair colour, outfit colour, and accessories. Avatar configuration is currently stored in the browser's local storage; it is not yet synced to a signed-in account. Profile-photo uploads and cross-device avatar sync require the authentication/storage phase.

## Recur Assistant improvements

The assistant includes suggested starter questions and a more specific subscription-analysis prompt. It can discuss records supplied by the dashboard, estimate billing equivalents, highlight possible duplicates, and explain upcoming renewals. It cannot cancel services, verify bank charges, or change subscription records. An `OPENAI_API_KEY` is required on the server for live responses.
