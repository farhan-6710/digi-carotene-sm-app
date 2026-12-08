# Memory

Durable decisions and gotchas that are not obvious from the code. Add a dated line when you learn one; remove it when it stops being true.

## Decisions

- **No server code.** The browser talks to Supabase directly. PHP (emails, reminders, crons) was removed: [php-features.md](./php-features.md).
- **One key file.** All keys live in `config.php`; the browser gets the public Supabase values at runtime from `/php/public-config.php`. No `.env`, no `VITE_*` keys.
- **Growth sync runs in the browser.** Connect + "Refetch data" pull Meta / Google data into Supabase; dashboards read cached rows. There is no Growth cron.
- **Picklists store stable `key` text**, not uuid FKs, so renaming a label never breaks reports (Sales CRM).
- **Brand source = `brandManifest.json` + `BRAND`.** Owner approved 2026-12-07 (overrides earlier “no brand manifest”). CSS tokens in `src/index.css` stay for visual theme only.
- **Services: one folder per domain** (`services/<domain>/`), one level deep, no barrels (owner, 2026-12-07).
- **Migrations are append-only.** `001_initial_schema.sql` is the full schema for a new project; numbered files are for existing DBs.
- **No automatic CRM popups.** A stage change asks only "Move to X?" (plus lost reason / deal value when required). The app never prompts to log a call or set a next follow-up; users do both by hand from the lead page.

## Gotchas

- A push to `main` runs `.github/workflows/deploy.yml` and publishes to the live site (`dist/` and `.htaccess`; not `docs/`).
- The GitHub repository is **public**. Never commit secrets or unfixed vulnerability details; keep those in `*.private.md` files (gitignored).

- Meta Page Insights reject the raw system-user token (`#190`); the app exchanges it for a Page token. `(#10) Application does not have permission` means the asset is not assigned to the system user.
- Some browsers block Google Ads REST (CORS). Retry in Chromium; there is no server fallback.
- Instagram follower history is capped at 30 days by Meta; posts and ads backfill 90 days.
- Missing `supabase_url` / `supabase_publishable_key` in `config.php` gives a blank app (`supabaseClient` throws, `#root` stays empty). Local dev needs the `php` CLI.
- Migration `108` changed `clients` RLS; deploy the matching frontend right after running it.
- `bun test` runs `*.test.ts`; they are excluded from `tsconfig.app.json`.
- Lazy route imports must use a literal path (`() => import("@/features/x/pages/XPage")`); a template string breaks the `@/` alias.
- `useTheme` lives in `shared/providers/themeContext.ts`, not in `ThemeProvider.tsx`.
- Post times sort by the fixed list in `posts-management/constants/postSchedule.ts` (10:00 AM to 7:00 PM). Times outside it fall back to text order, so test fixtures must use listed times.

## Log

- 2026-12-07 — Pre-refactor audit and cleanup. 42 dead files removed, unused deps `next-themes` and `@fontsource-variable/geist` removed, docs consolidated.
- 2026-12-07 — Phase 1 (foundation) done. Patterns recorded in [PLAYBOOK.md](./PLAYBOOK.md).
- 2026-12-07 — Brand manifest approved (D1 override). `brandManifest.json` + `BRAND`; `index.html` SEO from Vite plugin.
- 2026-12-07 — Task dialog validation (`buildTaskSavePayload` / "Select a project.") now runs before `setIsSaving(true)`. Same outcome, no spinner flash on validation errors.
- 2026-12-07 — Phase 2 signed off in docs (awaiting owner smoke). Shared patterns: `useFormDialogState`, `Result<T>`, `projectKeyToTaskProjectIds`, brand-only-source + route path constants.
- 2026-12-07 — Phase 4 done. Learning hooks share `useBenchmarkActions` (services passed in); account dialogs keep their own save flow (close before reload, abort handling), so not `useFormDialogState`. Selected-account providers use `useUrlParam` (it trims the id).
- 2026-12-07 — Phase 3 done. Reports keep their own URL sync (`useUrlParam` would change behaviour: local state, multi-value status, two-param range).
- 2026-12-08 — Refactor complete (Phase 5). `max-lines` 120 is an ESLint **error**. PHP: each digest has `*Queries.php` (data) and `*Html.php` (email body); shared `supabaseRequest`, `fetchTeamMembers` and `idsFromRows` stay in `lib/supabase.php`. Edge function: `request.ts` and `geminiStream.ts` hold the pure parts and are unit-tested with `bun test`.
- 2026-12-07 — One dialog-state hook: `useProjectDialogState` composes `useFormDialogState`. Project delete now shows the success toast before reload/close (was after), the same order as every other dialog. Visible difference: none in practice.
