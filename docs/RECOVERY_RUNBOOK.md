# Recovery runbook

Draft. Items marked TO CONFIRM depend on the Supabase plan and accounts NEXA chooses. A restore check must be run and recorded before launch.

## Migration order and rollback

Migrations are in `supabase/migrations`, applied in numeric order (0001 to the latest). Each change is additive or tightens access. Rollback of the app: redeploy the previous Vercel deployment; the database stays on the newer schema, which the previous app version tolerates because migrations only add objects. Never drop a column in the same release that stops using it.

Test every migration on the preview Supabase project before production.

## Backups

- Database: Supabase automatic backups (TO CONFIRM retention for the plan; point-in-time recovery is a paid add-on).
- Files: Supabase Storage has no automatic versioned backup. Candidate CVs (`cvs`) and media (`media`) need a scheduled copy to NEXA-controlled storage (TO CONFIRM provider and schedule).
- Before any risky change: take a manual database backup or dump and note the time.

## Restore check (record the date and result)

1. Restore the latest backup into a scratch Supabase project.
2. Confirm row counts for leads, applications, content_pages, rates.
3. Confirm a sample CV downloads from the restored copy of the file backup.
4. Delete the scratch project.

## Incidents

- Leaked key: rotate it in Supabase or the provider, update Vercel environment variables, redeploy, and review the audit log.
- Unsafe upload: remove the object from the `cvs` bucket, mark the application withdrawn, and note it on the record.
- Email provider outage: nothing is lost; notifications retry with backoff and can be retried from Activity.
- Wrong price published: unpublish the rate (Services and pricing > rate > Unpublish); the site reverts to "Custom quote" immediately.

## Stale temporary data

A daily job removes application rows and files whose upload never completed (older than 24 hours). Retention and deletion of old applications follows the period NEXA approves in its privacy policy (TO CONFIRM); deletion is a deliberate admin action and is not automated.
