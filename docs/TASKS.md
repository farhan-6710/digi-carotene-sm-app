# Tasks

Update after every change. History is in `git log`.

## Now

- Website leads: migration `129_website_leads.sql` applied 2026-12-17. digicarotene.com forms call `submit_website_lead`; the lead page shows "Website form" and "Form page". The website also copies every lead to the Google Sheet backup (one "Leads" tab). Apply 129 before any sm-app deploy (the leads select needs `source_detail`).
- Task manager rebuild: Phases 0–9 and 11 built, migrations through `129` applied; `130` (Growth tokens) written, not applied ([task-management.md](./task-management.md)). Phases 10 and 12 parked.
- Tasks UI redesign (UI only): shell, All tasks, My Tasks, drawer and task page pushed. Dialogs (step 4) not started.
- Deploys paused by the owner on 2026-12-17 ([DEPLOY.md](./DEPLOY.md#deploys-paused)). The live site runs `a253b6e`, which includes the redesign: the redesign pushes (`563e7aa`, `ec514d7`) failed with an FTP timeout on port 21, then the `a253b6e` deploy succeeded.

## Waiting on the owner

- [ ] Website leads: delete the 7 "TEST Claude" test leads (CRM + Sheet); paste the new Apps Script and run `migrateOldTabs` once.
- [ ] Supabase: set Resend as custom SMTP, turn on **Confirm email**, allow-list `/auth?form-type=login`, and review existing users.
- [ ] Check the Tasks page on the live site, including the redesigned shell, lists, drawer and task page. Tell Sai the answers to D8–D10 and D19.
- [ ] Resume deploys when ready ([DEPLOY.md](./DEPLOY.md#deploys-paused)).
- [ ] Growth tokens out of the database: follow the first rollout in [DEPLOY.md](./DEPLOY.md#growth-proxy) (copy tokens to secrets, deploy `growth-proxy`, local check, push, migration `130`).
- [ ] Signed-in check of the CRM screens, restyled tables and Growth pages.
- [ ] Deploy the assistant edge function ([DEPLOY.md](./DEPLOY.md)), then ask Pulse one question.
- [ ] Delete the Hostinger crons. Keep `public_html/php/config.php`.
- [ ] Add `supabase_publishable_key` to local and server `config.php`, then delete `.env` / `.env.local` and the `VITE_*` GitHub secrets.

## Planned

- Task Phases 10 and 12 (inbox, reminders): parked 2026-12-15. Do not start unasked. Commit `e1783ac` is titled "phase 12" but only changed `.claude/settings.json`.
- Task Phases 13–18: not started.
- Pulse knowledge retrieval (RAG): proposal awaiting a decision ([brief](./product/Pulse_RAG_Manager_Brief.pdf)).

## Known gaps

- Reduced motion covers CSS animations and the theme toggle, not the Framer Motion transitions.
- Brand audience, voice, touch icon, theme colour and share image are `TBD` in `brand_manifest.ts`.

## Accepted for V1

- Team roles are enforced in the UI only, except tasks and Sales CRM.
