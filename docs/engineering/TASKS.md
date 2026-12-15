# Tasks

Where the project stands. Update at the end of every task. History lives in `git log`.

## Now

- Task management rebuild ([task-management.md](../product/task-management.md)): Phases 0–1 done (`113` applied 2026-12-14). Phase 2a done (`114` applied 2026-12-14). Phase 2b done (`115` applied 2026-12-14). Phase 2c done (`116` applied 2026-12-14). Phase 3a done (`117` applied 2026-12-14). Phase 3b done (`118` applied 2026-12-14). Phase 4a (route, My Tasks) done. Phase 4b done (`119` applied 2026-12-14). Phase 5a (task drawer) done. Phase 5b done (`120` applied 2026-12-14). Phase 5c done (checkpoint passed). Phase 6a done: All tasks filters (assignee, reviewer, raised by, priority, due) and Recently updated sort. Phase 6b done (Board view on All tasks). Phase 6c done (List grouping and column chooser). Phase 6d done (`121` applied 2026-12-15). Phase 6e done (Ctrl/Cmd+K search). Phase 6 done. Phase 7 done (Quick add, type, overdue prompt, duplicate with subtasks). Phase 8a done (checklist; `122` applied). Phase 8b done (dependencies; `123` applied 2026-12-15). Phase 8c done in code (completion rules and unblock notifications; `124` applied 2026-12-15). Phase 8 done. Phase 9a done in code (task comments, threads, key chips; `125` applied 2026-12-15). Phase 9b done in code (realtime and unread comment counts; `126` applied 2026-12-15). Next: 9c attachments.

All database migrations are applied (archive `001`–`111` by hand; new ones through the CLI, see [database.md](./database.md)).

## Waiting on the owner (only things code cannot do)

- [ ] Task management: check the Tasks page on the live site (create a task, change its status). Tell Sai the answers to D8–D10 and D19.
- [ ] Signed-in check of the CRM workspace (Today, Leads, Board, Meetings, Overview, Settings, lead page) and the restyled tables / Growth pages.
- [ ] Deploy the assistant edge function (command in [deploy.md](./deploy.md)), then ask Pulse one question.
- [ ] PHP removed: delete the Hostinger crons. Keep `public_html/php/config.php` and the Resend key. See [php-features.md](./php-features.md).
- [ ] Keys moved to `config.php`: add `supabase_publishable_key` to local and server `config.php` **before** deploying; then delete `.env` / `.env.local` and the `VITE_*` GitHub secrets. See [deploy.md](./deploy.md).

## Accepted for V1

- Team roles are enforced in the UI only (security finding 4).

## Recent

- 2026-12-10 — Applied `112_lead_website_and_deal_type.sql` via CLI. Documented project ref `zobqjcjljathvastszep`, kept sequential `NNN_` migration names; `db:*` scripts use linked `--remote`.
- 2026-12-08 — CRM redesign: one workspace header with tabs; Today, Leads, Overview and the lead page redesigned. `DirectoryTable`, `StatsCards` and `UnderlineTabs` restyled and shared app-wide; Growth pages aligned. Loading tables fill the screen. Migrations moved to the Supabase CLI.
- 2026-12-08 — PHP removed (emails, reminders, digests, CRM purge): [php-features.md](./php-features.md).
- 2026-12-08 — Refactor complete: every source file ≤ 120 lines (`max-lines` is a lint error), services per domain, recipes in [PLAYBOOK.md](./PLAYBOOK.md).
