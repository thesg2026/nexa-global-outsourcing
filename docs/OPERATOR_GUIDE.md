# NEXA admin operator guide

Draft for NEXA review. Screens are described as built; check each step on staging before relying on it.

## Roles

| Role | Can do |
| --- | --- |
| Super admin | Everything, including users, activity log, recruiting. |
| Director | Publish, all markets, leads export. Recruiting only if "Recruiting access" is ticked. |
| Content manager | Edit pages, services, rates, FAQs, resources, media. Cannot publish. |
| Market manager | Edit content and work leads for their own markets. Cannot publish. |
| Recruiter | Only vacancies assigned to them and their applications. No leads, no content. |

Anyone who can publish, and every director and super admin, must complete authenticator-app MFA each session (Admin > Security).

## Everyday tasks

**Change a page (including the homepage headline).** Pages > open the page > edit text > Save as new draft > Submit for review. A publisher opens the page and clicks Publish on that revision. The previous version stays live until then. To undo, choose Restore as draft on an older revision and publish it. Homepage: the first heading is the headline and the first paragraph is the supporting text.

**Change a price.** Services and pricing > open the rate (or Add a rate) > edit > Save. Any edit returns the rate to draft. A publisher clicks Approve and publish. Service pages, package cards and the price table all read the same record. A service with no published rate shows "Custom quote".

**Edit a service, industry or market.** Open it, edit, and use Submit for review; a publisher publishes. A sector appears publicly only when NEXA has ticked "confirmed delivery scope".

**Change the menu, contact details or redirects.** Navigation, Settings and Redirects. Publishers only. When a URL changes, add a redirect from the old path to the new one.

**Handle an enquiry.** Leads > open a lead > set owner, status, follow-up date; add private notes. Duplicates (same email) are listed on the lead. Leads are limited to your assigned markets. Directors and super admins can export approved fields as CSV; each export is logged.

**Run a vacancy.** Vacancies > Create draft > fill in details and screening questions > set open/close times in the stated time zone > Status: Published. To stop applications, set Closed or Paused; the form and the server both refuse new applications immediately and the public page shows the closure.

**Review a candidate.** Applications > open a candidate > Open CV (a link that expires in 60 seconds; each open is logged) > add a note > change stage.

**Add or remove staff.** Users > Invite (they receive an email to set a password). Offboard deactivates the profile, blocks sign-in, and returns their leads and vacancies to unassigned.

**Check problems.** Activity shows failed emails with a Retry button and the audit log of publishes, price changes, role changes, CV opens and exports.

## When something looks wrong

- An enquiry or application confirmation message appears but no email arrived: Activity > Email delivery problems. The record is always saved first; emails are queued and retried.
- A page still shows old copy: publishing refreshes the public site within seconds; if not, check the revision is marked LIVE.
- Someone cannot see a lead or candidate: their role or markets, or the vacancy assignment.
