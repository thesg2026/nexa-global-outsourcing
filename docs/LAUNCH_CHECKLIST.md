# Launch checklist and acceptance record

Do not connect Vercel to this repository, point the domain, or publish content until every item below is checked and NEXA has approved launch.

## Before staging
- [ ] NEXA-controlled GitHub, Supabase, Vercel and domain accounts; ownership transferred.
- [ ] Separate Supabase project for previews; Vercel environment variables scoped Production vs Preview.
- [ ] `npm install`, then `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass.
- [ ] Migrations applied in order on preview, then production. `npm run seed` loaded as draft.
- [ ] First super admin created; MFA enrolled.
- [ ] Supabase Auth: turn OFF "Allow new users to sign up" (staff are invited only), set Site URL and redirect URLs to the production domain, enable leaked-password protection.
- [ ] Run `supabase/tests/rls_acceptance.sql` on staging; every line matches its expectation.
- [ ] Email provider, sending domain (SPF/DKIM) and `CRON_SECRET` configured; Turnstile keys set.

## Content
- [ ] NEXA has approved every page's copy, service scope, prices, contact details and any client evidence.
- [ ] Founder, director and registry details are absent; no unsupported claims, counts or badges.
- [ ] Statutory audit exclusion appears in the footer and on service pages.
- [ ] Prices entered as rates and published by a publisher; otherwise "Custom quote".
- [ ] Redirects added for any changed URLs.

## Acceptance scenarios (record date, tester, result)

| Scenario | Result |
| --- | --- |
| Edit and publish a service or rate: editor previews, publisher approves, service and pricing pages update together without a deployment | |
| Edit homepage copy, a menu link, a market relationship profile and an FAQ; permissions, preview and publish behave | |
| Quote request from a market or service page saves source data, reaches the right queue, shows notification state | |
| Publish a vacancy; candidate applies with a PDF; recruiter opens the CV, adds a note, shortlists | |
| Close a vacancy: UI and server endpoint refuse applications; listing and structured data reflect closure | |
| Anonymous users cannot read drafts, notes, leads, applications; each role blocked from unassigned records (including direct API requests); offboarding revokes access | |
| Repeated submissions create no duplicates; failed notification is visible and retryable; temporary uploads cleaned up | |
| Preview and production use separate data; main deploys the approved build; staff follow the operator guide | |

## Technical
- [ ] Mobile Lighthouse for Home and one service page: performance 90+, accessibility 95+.
- [ ] Keyboard-only and reduced-motion walkthrough; mobile enquiry walkthrough.
- [ ] Route and link check; sitemap and robots; canonical tags; unique titles and descriptions.
- [ ] Restore check recorded (see RECOVERY_RUNBOOK).
- [ ] Production smoke test with approved test records.

## Recurring costs to itemise for NEXA
Supabase, Vercel, email provider, domain, monitoring, Turnstile (free tier available), any image licences. Owners for alerts, backups and support after launch: TO AGREE.

## Access test record

`supabase/tests/rls_acceptance.sql` was run against the development Supabase project on 2026-12-11. It found that the API roles had no table privileges (fixed in migration 0010) and, after the fix, every expectation held: anonymous visitors cannot read drafts, leads, applications, notifications, audit log or internal columns; market managers see only their market; recruiters see only their assigned vacancies; content managers cannot publish; deactivated staff see nothing; directors can publish. Re-run before launch on the production-equivalent project.
