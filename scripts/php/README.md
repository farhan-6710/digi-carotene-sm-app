# PHP scripts (Hostinger)

Deploy this folder to `public_html/php/`. Deploy overview: **[docs/engineering/deploy.md](../../docs/engineering/deploy.md)**.

PHP sends Resend emails and runs CRM cron jobs. Growth sync is browser TypeScript, not PHP.

| Script | Job |
|--------|-----|
| `send_midnight_post_digest.php` | Digest email + in-app notifications |
| `send_midnight_task_digest.php` | High-priority task digest email + in-app notifications |
| `send_custom_report.php` | Email custom Growth report PDF (called from Custom Report Builder; signed-in team users only) |
| `send_meeting_invite.php` | CRM meeting invite email (called from the app; signed-in team users only) |
| `send_sales_reminders.php` | CRM follow-up reminders |
| `send_sales_digest.php` | CRM overdue digest |
| `purge_crm_expired.php` | Hard-deletes leads soft-deleted 30+ days ago and audit rows older than 2 years |

Shared code in `lib/`:

| File | Holds |
|------|-------|
| `bootstrap.php` | Config loading, HTTP helper, cron access check (`cron_secret`), `brandManifest()` / `brandName()` |
| `supabase.php` | `supabaseRequest`, `requireTeamUser` (Supabase session + team role), `fetchTeamMembers`, `idsFromRows` |
| `postDigestQueries.php` · `digest.php` · `digestHtml.php` | Post digest: data, sections by role, email body |
| `taskDigestQueries.php` · `taskDigest.php` · `taskDigestHtml.php` | Task digest: data, items and sort, email body |
| `customReport.php` | Custom report recipients, file name and email body |
| `resend.php` · `crmCron.php` | Resend email, CRM cron setup |

`brandManifest.json` must sit next to these files (deploy copies it); locally it is read from the repo root.

Copy `config.example.php` → `config.php` (gitignored). Do not overwrite production `config.php` on upload.

Cron schedule and paths: [docs/engineering/deploy.md](../../docs/engineering/deploy.md#hostinger-cron-commands).
