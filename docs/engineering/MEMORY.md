# Memory

Decisions and gotchas that are not obvious from the code. Add one when you learn it; remove it when it stops being true.

## Decisions

- **No server code.** The browser talks to Supabase directly. PHP (emails, reminders, crons) was removed: [php-features.md](./php-features.md).
- **One key file.** All keys live in `config.php`; the browser gets the public Supabase values at runtime from `/php/public-config.php`. No `.env`, no `VITE_*` keys.
- **Growth sync runs in the browser.** Connect + "Refetch data" pull Meta / Google data into Supabase; dashboards read cached rows. There is no Growth cron.
- **Picklists store stable `key` text**, not uuid FKs, so renaming a label never breaks reports (Sales CRM).
- **Brand source = `brandManifest.json` + `BRAND`.** Owner approved 2026-12-07 (overrides earlier “no brand manifest”). CSS tokens in `src/index.css` stay for visual theme only.
- **Services: one folder per domain** (`services/<domain>/`), one level deep, no barrels (owner, 2026-12-07).
- **Migrations go through the Supabase CLI** (numbered `NNN_<name>.sql` in `supabase/migrations/`, continuing from `112`; not timestamps — `112` is already on remote as that version). Apply with the connector or `bun run db:push` after `supabase link`. Hosted ref `zobqjcjljathvastszep` is in [database.md](./database.md). `scripts/migrations/` (001–111) is the hand-applied archive. Append-only. No local Supabase Docker stack in V1.
- **Task rebuild:** decisions D1–D19 live in [task-management.md](../product/task-management.md#decisions). Schema goes in additively, so each phase can deploy on its own.
- **Task due date is `due_at` only.** `Task.eta_date` / `eta_time` are IST labels derived in `taskDb.ts`; the same goes for subtasks, which are `tasks` rows with a `parent_id` (task lists must filter `parent_id is null`).
- **No automatic CRM popups.** A stage change asks only "Move to X?" (plus lost reason / deal value when required). The app never prompts to log a call or set a next follow-up.
- **Section tabs share one header** through a layout route with `handle.transitionKey` (CRM). Other sections (Growth) keep one `PageHeader` per page.

## Gotchas

- A push to `main` runs `.github/workflows/deploy.yml` and publishes to the live site (`dist/` and `.htaccess`; not `docs/`).
- The GitHub repository is **public**. Never commit secrets or unfixed vulnerability details; keep those in `*.private.md` files (gitignored).
- Meta Page Insights reject the raw system-user token (`#190`); the app exchanges it for a Page token. `(#10) Application does not have permission` means the asset is not assigned to the system user.
- Some browsers block Google Ads REST (CORS). Retry in Chromium; there is no server fallback.
- Instagram follower history is capped at 30 days by Meta; posts and ads backfill 90 days.
- Missing `supabase_url` / `supabase_publishable_key` in `config.php` gives a blank app (`supabaseClient` throws, `#root` stays empty). Local dev needs the `php` CLI.
- `bun test` runs `*.test.ts`; they are excluded from `tsconfig.app.json`.
- Lazy route imports must use a literal path (`() => import("@/features/x/pages/XPage")`); a template string breaks the `@/` alias.
- `useTheme` lives in `shared/providers/themeContext.ts`, not in `ThemeProvider.tsx`.
- Post times sort by the fixed list in `posts-management/constants/postSchedule.ts` (10:00 AM to 7:00 PM). Times outside it fall back to text order, so test fixtures must use listed times.
- Supabase CLI 3 targets a local stack by default; `db:status` / `db:push` pass `--remote` (linked project). Run `supabase link` once per machine. Agent / CI-style push needs `bun run db:push -- --yes`.
