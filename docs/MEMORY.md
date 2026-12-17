# Decisions and lessons

Only what the code does not show. Remove an entry when it stops being true. Task decisions: [task-management.md](./task-management.md#decisions).

## Decisions

- **No server code** beyond the assistant edge function and `public-config.php`. The browser talks to Supabase.
- **One key file**, `config.php`. No `.env`, no `VITE_*` keys.
- **Auth session in `localStorage`** (Supabase default). Owner kept it, 2026-12-17.
- **Brand manifest at the root** (`brand_manifest.ts`).
- **Services: one folder per domain**, no barrels.
- **Migrations are sequential numbers**, not timestamps: `001`–`111` were applied by hand, `112` is on remote as that version.
- **CRM picklists store a stable `key`**, so renaming a label never breaks reports.
- **No automatic CRM popups.** A stage change asks only "Move to X?" (plus lost reason or value when required).
- **Task due date is `due_at` only.** `eta_date` / `eta_time` on the type are IST labels derived in `taskDb.ts`. Subtasks are `tasks` rows with `parent_id`, so task lists filter `parent_id is null`.
- **CRM tabs share one header** through a layout route with `handle.transitionKey`.

## Gotchas

- `bunfig.toml` sets `env = false`: the app reads no `.env`, and the Claude sandbox blocks the read, which made Bun exit silently.
- Meta Page Insights reject the raw system-user token (`#190`); the app exchanges it for a Page token. `(#10)` means the asset is not assigned to the system user.
- Some browsers block Google Ads REST (CORS). There is no server fallback.
- Instagram follower history is capped at 30 days by Meta.
- A missing Supabase value in `config.php` gives a blank app. Local dev needs the `php` CLI.
- Supabase CLI 3 targets a local stack by default; the `db:*` scripts pass `--remote`.
- Lazy route imports need a literal path; a template string breaks the `@/` alias.
- `useTheme` lives in `shared/providers/themeContext.ts`.
- Post times sort by the list in `posts-management/constants/postSchedule.ts`; test fixtures must use listed times.
- Recharts children must stay direct children of the chart.
- `cn` lets a later class override an earlier one, so pass overrides last.
- `bun test` output: check the `pass` / `fail` lines, not the last line.

## Removed PHP features (2026-12-08)

Meeting invite and report emails, post and task digests, CRM reminders, overdue digest and the 30-day purge are off. The database still has their functions and columns (migration 109), so no migration is needed to restore them.

To restore: find the old `scripts/php/` and services with `git log --diff-filter=D -- scripts/php`, fix the meeting invite's fixed 10:00 start, add back `cron_secret`, `portal_posts_url`, `portal_tasks_url` in `config.php`, update `scripts/php/.htaccess`, add the files to the deploy bundle and recreate the Hostinger crons.
