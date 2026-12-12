# NEXA website, careers and admin portal

Next.js (App Router, TypeScript, Tailwind) on Vercel, with Supabase Auth, Postgres and Storage.

## Status: work in progress, not built or run, NOT live

This code was written without being able to install dependencies, so it has **not been built, type-checked against Next/Supabase types, or run**. Treat the first `npm install && npm run typecheck && npm run build` as the first test, and expect some fixes.

## What exists

| Area | Where |
| --- | --- |
| Schema, RLS, storage, publish/restore functions | `supabase/migrations/0001..0010` (all applied to the Supabase project), access test in `supabase/tests/` |
| Catalogue seed (14 core services, 16 workstreams, 6 engagement models, 27 industries, 3 markets) | `src/content/seed.ts`, `scripts/seed.ts`. Loaded into the development Supabase project as drafts. |
| Public site: home, services, pricing, industries, markets, who-we-help, quote form, careers (list, role, apply), resources hub, articles/case stories/samples, FAQs, editable static pages, 404, sitemap, robots | `src/app/(site)` |
| Enquiry and application APIs: validation, honeypot, optional Turnstile, idempotent retries, private CV upload, server-side open/closed check | `src/app/api` |
| Email queue worker with retry/backoff, orphan cleanup | `src/app/api/cron`, `vercel.json` |
| Admin sign-in, password reset, invitations, TOTP MFA for privileged roles and publishers | `src/app/admin/login`, `reset`, `security`, `src/app/auth/callback` |
| Admin content: pages with revisions (save, review, publish, restore, mobile preview), services, rates with publisher approval, industries and markets, FAQs, resources and proof, media library, contact settings | `src/app/admin/*` |
| Admin operations: leads (list, detail, notes, assignment, follow-up, duplicates, CSV export), vacancies (create, schedule in a time zone, publish/close), applications (candidate page, notes, stage, signed CV links), users (invite, roles, markets, offboarding), activity (audit log, failed emails with retry) | `src/app/admin/*` |

## Still not done

- Everything is unrun: no install, build, type-check or browser test has happened, because package installs were blocked. Expect fixes on the first build.
- No staff user created and no content published; the catalogue exists only as drafts. The public site therefore shows reviewed defaults and "Custom quote" everywhere.
- Navigation menu structure is generated from the catalogue, not editable in the admin. Redirect management is not built.
- Page layout is a fixed set of blocks (headings, text, lists, notes, buttons); there is no drag-and-drop section builder.
- Industry and market pages are templated; example deliverables per sector need NEXA-approved content.
- Real copy, photography, team profiles, credentials, client proof, privacy and terms text, retention period, contact details: all pending NEXA.
- Not done from the brief: Figma designs, Lighthouse and accessibility audit runs, cross-browser tests, backup/restore drill, operator guide, launch checklist.
- Automated tests do not exist yet.

## Content rules followed

- No prices are published. Every rate is "Custom quote" until a row in `rates` is `published` with `approved_at` set (RLS enforces this). Pages, packages and the price table all read the same rows via `formatPrice`.
- Statutory audit exclusion appears in the footer and on service pages.
- No client counts, testimonials, founder or registry details.
- "Serving clients since 2020" is used as the approved history line.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in values (never commit them).
3. Migrations 0001 to 0006 are already applied to the `nexa-global-outsourcing` Supabase project. For any other project, apply them in order. Run `npm run seed` (loads everything as draft).
4. Create the first staff user in Supabase Auth, then insert a `staff_profiles` row with role `super_admin`.
5. In Vercel, set Production and Preview env vars separately so previews use non-production data. Set `CRON_SECRET`.

## Security notes

- Leads, applications, notes, notifications and audit rows have no anonymous policies; writes go through server routes using the service role key.
- Anonymous column grants hide recruiter, alert emails and routing emails on `vacancies` and `markets`.
- CVs live in a private bucket and are opened only through a 60-second signed URL after an RLS check, and the access is audit-logged.
- Publishing is guarded by a database trigger, so direct API calls cannot bypass the publish permission.

## Images, icons and motion

- Icons come from `lucide-react` (see `src/components/icons.tsx` for the service, industry and model maps).
- Photos live in `public/images/` and are declared in `src/content/images.ts`. A slot set to `null` shows an illustration or icon instead. Full instructions and licensing rules: `public/images/README.md`.
- Motion is CSS-only and switches off for visitors who prefer reduced motion.
