# Tasks

Last updated: 2026-12-18 IST. Update after every change, with the date and time. History is in `git log`.

## Now

- After the simplification refactor is live: delete the old `assistant` edge function. Until then the live site still uses it.
- Tasks UI redesign: shell, All tasks, My Tasks, drawer and task page are live. Dialogs (step 4) not started.
- Database: migrations through `133` applied; `134` (delete shoot bookings) is written, not applied. Until then Delete on a shoot shows an error. Check the first manager and sales logins when they are added.

## Waiting on the owner

- [ ] Supabase: sign up once with a new email to check the confirmation email arrives (Resend as custom SMTP, `/auth?form-type=login` allow-listed). Then review existing users.
- [ ] Check the Tasks page on the live site, including the redesigned shell, lists, drawer and task page. Tell Sai what changed: people "dependencies" became followers, clients are never assignees, clients see only tasks marked visible to them, and emoji reactions were left out.
- [ ] Signed-in check of the CRM screens and restyled tables.
- [ ] Delete the Hostinger crons. Keep `public_html/php/config.php`.
- [ ] Google Ads: set the four Google secrets before connecting the first account ([DEPLOY.md](./DEPLOY.md#connect-google-ads)).

## Done

| When (IST) | What |
|------------|------|
| 2026-12-18 18:05 | Shoot bookings: Edit (time while upcoming, notes always) and Delete buttons on every row for admins and managers. CRM: optional note on each follow-up (column existed since `084`). Tasks: period filter in the header of My Tasks and All tasks, This Month by default |
| 2026-12-18 | Tasks: My Tasks now uses the All tasks List and Board (`TasksWorkspace`), scoped to the person (view as kept). Its old section list, calendar move menu and "clear for today" line are gone. Boards show every status column, Done and Cancelled included, with no Status filter. List rows drag between Status, Priority and Due groups. Not yet checked in a browser |
| 2026-12-17 19:19 | My Tasks has a List / Board switch (`?view=board`); its board shows the open-status columns |
| 2026-12-17 19:15 | Checklist items private to whoever added them: migration `133` applied, panel says "Only you see these" |
| 2026-12-17 18:25 | Audit Low items (local, not pushed): reloads keep content app-wide (`useFetch` `isRefreshing`); "Add …" button on empty tables; Phantom skips its block merge if phantom-ui internals change; no types or constants left in `.tsx`; seven single-feature files moved from `shared/` into their feature |
| 2026-12-17 18:16 | App-wide states (local, not pushed): lists are hidden instead of saying "No … yet" when their load fails; option lists toast a failed load and retry; Manage Accounts, client project tasks, the client Growth gate and subtask assignees show their load errors; task screens use skeletons; raw database errors are reworded |
| 2026-12-17 17:58 | Tasks pending states (local, not pushed): a background refetch keeps lists on screen instead of a spinner or skeleton; checklist, dependency, attachment, menu, title, priority, lifecycle, My Tasks move and Board drag show a spinner while saving |
| 2026-12-17 17:48 | Fix (local, not pushed): **Add Subtask** button crashed the app ("reading 'trim'") since `c92bae5`: the click event reached `openAdd` as form values. Task management wiring audited after the refactors; nothing else broken |
| 2026-12-17 15:58 | Simplification refactor: edge functions cut to two small proxies (`gemini-proxy` and `growth-proxy` deployed, Pulse checked), shared project and Growth code, 7 docs, strict sandbox for Claude Code |
| 2026-12-17 15:17 | **Confirm email** is on in Supabase (checked) |
| 2026-12-17 15:15 | Team roles enforced in the database: migrations `131` and `132` applied, `growth-proxy` redeployed. Checked live with one login of each kind in use (admin, SM executive, editor, client, unlinked) and logged out. No manager or sales login exists yet; those roles were tested only in a local copy |
| 2026-12-17 | Unused root `.env` and `.env.local` removed; `VITE_*` GitHub secrets deleted |
| 2026-12-17 13:47 | `growth-proxy` token fix deployed and live site updated (`e6bba96`) |
| 2026-12-17 13:23 | Growth tokens out of the database: migration `130` applied; calls go through `growth-proxy`. Checked with Meta ads and Instagram; Facebook Pages and Google Ads are untested, as none are connected |
| 2026-12-17 13:19 | Deploys resumed; redesign, website leads and Growth proxy live (`6805a1d`) |
| 2026-12-17 | Website leads: migration `129` applied, test leads deleted, new Apps Script in place and `migrateOldTabs` run (confirmed by the owner). Site forms call `submit_website_lead`; every lead is also copied to the Google Sheet |
| 2026-12-17 | `supabase_publishable_key` set in local and server `config.php` |
| 2026-12-15 | Task manager phases 0–9 and 11 (migrations `113`–`128`) |

## Planned

Nothing here starts unasked. Task spec: [Developer Requirements v1](./product/specs/Digi%20Carotene%20Task%20Management%20-%20Developer%20Requirements%20v1.pdf); where it differs from the app, the app wins.

| Task phase | Scope |
|------------|-------|
| 10 (parked) | Inbox: done and snooze, more notification types, automatic followers |
| 12 (parked) | Scheduled jobs: due reminders, overdue escalation at 0 / 24 / 48 / 72 h, 09:30 summary in the app |
| 13 | Calendar and timeline |
| 14 | Capacity (10:00–19:00 IST, Mon–Sat, 7 h a day) and workload grid |
| 15 | Recurring tasks and templates |
| 16 | Time tracking, one timer per user |
| 17 | Automations |
| 18 | Reports: on-time rate, throughput, ageing, CSV |

- Pulse knowledge retrieval (RAG): awaiting a decision ([brief](./product/Pulse_RAG_Manager_Brief.pdf)).

## Known gaps

- Reduced motion covers CSS animations and the theme toggle, not the Framer Motion transitions.
- Brand audience, voice, touch icon, theme colour and share image are `TBD` in `brand_manifest.ts`.
