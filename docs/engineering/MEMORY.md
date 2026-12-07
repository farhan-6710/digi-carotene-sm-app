# Memory

Durable decisions and gotchas that are not obvious from the code. Add a dated line when you learn one; remove it when it stops being true.

## Decisions

- **No Node API.** The browser talks to Supabase directly; PHP on Hostinger is email/cron only.
- **Build-time env.** `VITE_*` values are compiled into `dist/`; production has no `.env`.
- **Growth sync runs in the browser.** Connect + "Refetch data" pull Meta / Google data into Supabase; dashboards read cached rows. There is no Growth cron.
- **Picklists store stable `key` text**, not uuid FKs, so renaming a label never breaks reports (Sales CRM).
- **Brand source = `brandManifest.json` + `BRAND`.** Owner approved 2026-12-07 (overrides earlier “no brand manifest”). CSS tokens in `src/index.css` stay for visual theme only.
- **`src/shared/constants/postDigestEmail.ts`** is kept although no TS imports it: the PHP digest (`scripts/php/lib/digest.php`) points to it as the section matrix.
- **Services: one folder per domain** (`services/<domain>/`), one level deep, no barrels (owner, 2026-12-07).
- **Migrations are append-only.** `001_initial_schema.sql` is the full schema for a new project; numbered files are for existing DBs.

## Gotchas

- A push to `main` runs `.github/workflows/deploy.yml` and publishes to the live site (`dist/`, `php/`, `brandManifest.json` into `php/`; not `docs/`).
- The GitHub repository is **public**. Never commit secrets or unfixed vulnerability details; keep those in `*.private.md` files (gitignored).
- PHP endpoints the browser calls (`send_custom_report.php`, `send_meeting_invite.php`) check the Supabase session and team role (`requireTeamUser`). `cron_secret` is for server crons only and must never be in a `VITE_*` variable.

- Meta Page Insights reject the raw system-user token (`#190`); the app exchanges it for a Page token. `(#10) Application does not have permission` means the asset is not assigned to the system user.
- Some browsers block Google Ads REST (CORS). Retry in Chromium; there is no PHP fallback.
- Instagram follower history is capped at 30 days by Meta; posts and ads backfill 90 days.
- Missing `VITE_SUPABASE_*` at build time gives a blank app (`supabaseClient` throws, `#root` stays empty).
- Migration `108` changed `clients` RLS; deploy the matching frontend right after running it.
- `bun test` runs `*.test.ts`; they are excluded from `tsconfig.app.json`.
- Lazy route imports must use a literal path (`() => import("@/features/x/pages/XPage")`); a template string breaks the `@/` alias.
- `useTheme` lives in `shared/providers/themeContext.ts`, not in `ThemeProvider.tsx`.
- Post times sort by the fixed list in `posts-management/constants/postSchedule.ts` (10:00 AM to 7:00 PM). Times outside it fall back to text order, so test fixtures must use listed times.

## Log

- 2026-12-07 — Pre-refactor audit and cleanup. 42 dead files removed, unused deps `next-themes` and `@fontsource-variable/geist` removed, docs consolidated. Plan: [REFACTOR_PLAN.md](../refactor/REFACTOR_PLAN.md).
- 2026-12-07 — Phase 1 (foundation) done. Patterns recorded in [PLAYBOOK.md](../refactor/PLAYBOOK.md).
- 2026-12-07 — Brand manifest approved (D1 override). `brandManifest.json` + `BRAND`; `index.html` SEO from Vite plugin.
- 2026-12-07 — Task dialog validation (`buildTaskSavePayload` / "Select a project.") now runs before `setIsSaving(true)`. Same outcome, no spinner flash on validation errors.
- 2026-12-07 — Phase 2 signed off in docs (awaiting owner smoke). Shared patterns: `useFormDialogState`, `Result<T>`, `projectKeyToTaskProjectIds`, brand-only-source + route path constants.
- 2026-12-07 — Phase 4 done. Learning hooks share `useBenchmarkActions` (services passed in); account dialogs keep their own save flow (close before reload, abort handling), so not `useFormDialogState`. Selected-account providers use `useUrlParam` (it trims the id).
- 2026-12-07 — Phase 3 done. Reports keep their own URL sync (`useUrlParam` would change behaviour: local state, multi-value status, two-param range).
- 2026-12-08 — Refactor complete (Phase 5). `max-lines` 120 is an ESLint **error**. PHP: each digest has `*Queries.php` (data) and `*Html.php` (email body); shared `supabaseRequest`, `fetchTeamMembers` and `idsFromRows` stay in `lib/supabase.php`. Edge function: `request.ts` and `geminiStream.ts` hold the pure parts and are unit-tested with `bun test`.
- 2026-12-07 — One dialog-state hook: `useProjectDialogState` composes `useFormDialogState`. Project delete now shows the success toast before reload/close (was after), the same order as every other dialog. Visible difference: none in practice.
