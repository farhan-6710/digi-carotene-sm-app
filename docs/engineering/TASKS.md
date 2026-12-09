# Tasks

Where the project stands. Update at the end of every task. History lives in `git log`.

## Now

Nothing in progress. All database migrations are applied (archive `001`–`111` by hand; new ones through the CLI, see [database.md](./database.md)).

## Waiting on the owner (only things code cannot do)

- [ ] Apply `supabase/migrations/112_lead_website_and_deal_type.sql` (Supabase connector `apply_migration`, or `bun run db:push`) **before** deploying the lead website / deal type change. Until then the leads list fails to load.

- [ ] Signed-in check of the CRM workspace (Today, Leads, Board, Meetings, Overview, Settings, lead page) and the restyled tables / Growth pages.
- [ ] Deploy the assistant edge function (command in [deploy.md](./deploy.md)), then ask Pulse one question.
- [ ] PHP removed: delete the Hostinger crons. Keep `public_html/php/config.php` and the Resend key. See [php-features.md](./php-features.md).
- [ ] Keys moved to `config.php`: add `supabase_publishable_key` to local and server `config.php` **before** deploying; then delete `.env` / `.env.local` and the `VITE_*` GitHub secrets. See [deploy.md](./deploy.md).

## Accepted for V1

- Team roles are enforced in the UI only (security finding 4).

## Recent

- 2026-12-08 — CRM redesign: one workspace header with tabs; Today, Leads, Overview and the lead page redesigned. `DirectoryTable`, `StatsCards` and `UnderlineTabs` restyled and shared app-wide; Growth pages aligned. Loading tables fill the screen. Migrations moved to the Supabase CLI.
- 2026-12-08 — PHP removed (emails, reminders, digests, CRM purge): [php-features.md](./php-features.md).
- 2026-12-08 — Refactor complete: every source file ≤ 120 lines (`max-lines` is a lint error), services per domain, recipes in [PLAYBOOK.md](./PLAYBOOK.md).
