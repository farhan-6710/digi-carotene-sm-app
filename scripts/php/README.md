# PHP scripts (Hostinger)

Deploy this folder to `public_html/php/`. Deploy overview: **[docs/engineering/deploy.md](../../docs/engineering/deploy.md)**.

PHP sends Resend emails and runs CRM cron jobs. Growth sync is browser TypeScript, not PHP.

| Script | Job |
|--------|-----|
| `send_midnight_post_digest.php` | Digest email + in-app notifications |
| `send_midnight_task_digest.php` | High-priority task digest email + in-app notifications |
| `send_custom_report.php` | Email custom Growth report PDF (called from Custom Report Builder) |
| `send_meeting_invite.php` | CRM meeting invite email (called from the app) |
| `send_sales_reminders.php` | CRM follow-up reminders |
| `send_sales_digest.php` | CRM overdue digest |
| `purge_crm_expired.php` | Hard-deletes leads soft-deleted 30+ days ago and audit rows older than 2 years |

Copy `config.example.php` → `config.php` (gitignored). Do not overwrite production `config.php` on upload.

Cron schedule and paths: [docs/engineering/deploy.md](../../docs/engineering/deploy.md#hostinger-cron-commands).
