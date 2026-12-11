# NEXA website, careers and admin portal

Next.js (App Router, TypeScript, Tailwind) on Vercel, with Supabase Auth, Postgres and Storage.

## Status: first-pass scaffold, not yet run

This code was written without being able to install dependencies, so it has **not been built, type-checked against Next/Supabase types, or run**. Treat the first `npm install && npm run typecheck && npm run build` as the first test, and expect some fixes.

## What exists

| Area | Where |
| --- | --- |
| Schema, RLS, storage | `supabase/migrations/0001..0003` |
| Catalogue seed (14 core services, 16 workstreams, 6 engagement models, 27 industries, 3 markets) | `src/content/seed.ts`, `scripts/seed.ts` |
| Public pages: home, services hub/detail, pricing, industries, markets, who-we-help, quote form, careers list/detail/apply, static pages, 404, sitemap, robots | `src/app/(site)` |
| Enquiry and application APIs (validation, honeypot, optional Turnstile, idempotent retries, private CV upload) | `src/app/api` |
| Email queue worker with retry/backoff, orphan cleanup | `src/app/api/cron`, `vercel.json` |
| Admin: sign-in, dashboard, leads (status, filters), applications (stage, signed CV links, audit) | `src/app/admin` |

## Not built yet (from the brief)

- Admin editors: pages/layout, services and pricing, industries and markets, resources and proof, media library, navigation and settings, users and activity, vacancy create/publish, lead notes/assignment/export.
- Content workflow (draft, review, publish, revisions, restore) and on-demand revalidation on publish. The tables exist; the UI and publish action do not.
- MFA enforcement, staff invitations, offboarding screens.
- Resources hub and articles, case studies, sample deliverables, careers filters beyond search, WhatsApp/contact details (need NEXA values).
- Hero photography, real copy, team profiles, credentials: all pending NEXA approval. Pages say so rather than inventing claims.
- Industry and market pages are templated; example deliverables per industry need NEXA-approved content.
- Figma designs, Lighthouse reports, restore check, operator guide.

## Content rules followed

- No prices are published. Every rate is "Custom quote" until a row in `rates` is `published` with `approved_at` set (RLS enforces this). Pages, packages and the price table all read the same rows via `formatPrice`.
- Statutory audit exclusion appears in the footer and on service pages.
- No client counts, testimonials, founder or registry details.
- "Serving clients since 2020" is used as the approved history line.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in values (never commit them).
3. Apply migrations to a **non-production** Supabase project first, in order. Run `npm run seed` (loads everything as draft).
4. Create the first staff user in Supabase Auth, then insert a `staff_profiles` row with role `super_admin`.
5. In Vercel, set Production and Preview env vars separately so previews use non-production data. Set `CRON_SECRET`.

## Security notes

- Leads, applications, notes, notifications and audit rows have no anonymous policies; writes go through server routes using the service role key.
- Anonymous column grants hide recruiter, alert emails and routing emails on `vacancies` and `markets`.
- CVs live in a private bucket and are opened only through a 60-second signed URL after an RLS check, and the access is audit-logged.
- Publishing is guarded by a database trigger, so direct API calls cannot bypass the publish permission.
