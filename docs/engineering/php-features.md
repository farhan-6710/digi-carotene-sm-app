# PHP features (removed)

PHP on Hostinger (`scripts/php/`) was removed on 2026-12-08. No cron runs and no email is sent.

**Keys and config stay.** `public_html/php/config.php` stays on the server (the deploy never uploads or deletes it), and deploy uploads `scripts/php/.htaccess` there to block all web access. `scripts/php/config.example.php` is the template. It holds only the Supabase and Resend keys (cron and digest keys were removed). Keep the Resend key and the `VITE_GROWTH_PHP_BASE_URL` GitHub secret.
This file lists what it did, so it can be brought back. The code is in git history: the last
commit that has `scripts/php/` is the parent of the commit that removed it
(`git log --diff-filter=D -- scripts/php`).

## What was removed

| Feature | Trigger | What it did | Now |
|---------|---------|-------------|-----|
| Meeting invite email | App: CRM lead → Schedule meeting | Emailed an `.ics` invite to attendees | Meeting saves; toast "PHP temporarily disabled" when attendees are picked |
| Custom report email | App: Custom Report Builder → Email | Emailed the report PDF | Toast "PHP temporarily disabled"; Download still works |
| Post digest | Cron, midnight | Email + in-app notification (`post_digest`) per team member | Not sent |
| Task digest | Cron, midnight | High-priority task email + in-app notification (`task_digest`) | Not sent |
| Sales reminders | Cron, every 5 min | Follow-up, meeting, call and task reminders (in-app, email if chosen) | Not sent; Reminder pickers removed from the lead composer |
| Overdue digest | Cron, 10:00 IST | Daily overdue follow-up summary (in-app, email if chosen) | Not sent |
| CRM purge | Cron, daily | Hard-deleted leads soft-deleted 30+ days ago and audit rows older than 2 years | Deleted leads stay restorable with no time limit |

Settings → Sales notifications now shows only "New lead assigned" (a database trigger, not PHP).

## Still in the database (unused)

Kept so nothing needs a migration, and so the features can return:

- Functions `crm_create_due_reminders()`, `crm_create_overdue_digest()`, `crm_purge_expired()` (migration 109, `service_role` only).
- Columns `reminder_minutes` and `reminded_at` on `lead_meetings`, `lead_calls`, `lead_tasks`; `reminded_at` on `lead_follow_ups`.
- Columns `follow_up_reminders`, `overdue_digest`, `email_reminders` on `crm_user_preferences`.
- Old `post_digest` / `task_digest` notifications still show in the inbox.

## To bring it back

1. Restore `scripts/php/` from git history and fix the meeting invite time (it used a fixed 10:00 start).
2. Restore the services (`phpEndpointService.ts`, `meetingInviteService.ts`, `customReportEmailService.ts`), the email modal and the reminder pickers; replace the `PHP_DISABLED_MESSAGE` toasts.
3. Add `VITE_GROWTH_PHP_BASE_URL` back to `vite-env.d.ts`, `.github/workflows/deploy.yml` and GitHub secrets, and copy `scripts/php` + `brandManifest.json` into the deploy bundle again.
4. Check `public_html/php/config.php` still has the Supabase `service_role` key, Resend key (template: `scripts/php/config.example.php`). Add back `cron_secret`, `portal_posts_url` and `portal_tasks_url` for the crons and digests. Replace `scripts/php/.htaccess` with the old one that only blocks `config.php` and `lib/`.
5. Add the Hostinger crons: post and task digests at midnight, reminders every 5 minutes, overdue digest at 10:00 IST, purge daily.
