# Tasks

Update after every change. History is in `git log`.

## Now

- Task manager rebuild: Phases 0–9 and 11 built, migrations through `128` applied ([task-management.md](./task-management.md)).
- UI redesign (UI only): All tasks and My Tasks pushed; drawer and task page awaiting owner review; dialogs next.

## Waiting on the owner

- [ ] Supabase: set Resend as custom SMTP, turn on **Confirm email**, allow-list `/auth?form-type=login`, and review existing users.
- [ ] Check the Tasks page on the live site. Tell Sai the answers to D8–D10 and D19.
- [ ] Signed-in check of the CRM screens, restyled tables and Growth pages.
- [ ] Deploy the assistant edge function ([DEPLOY.md](./DEPLOY.md)), then ask Pulse one question.
- [ ] Delete the Hostinger crons. Keep `public_html/php/config.php`.
- [ ] Add `supabase_publishable_key` to local and server `config.php`, then delete `.env` / `.env.local` and the `VITE_*` GitHub secrets.

## Planned

- Task Phases 10 and 12 (inbox, reminders): parked 2026-12-15. Do not start unasked.
- Task Phases 13–18: not started.
- Pulse knowledge retrieval (RAG): proposal awaiting a decision ([brief](./product/Pulse_RAG_Manager_Brief.pdf)).

## Known gaps

- Reduced motion covers CSS animations and the theme toggle, not the Framer Motion transitions.
- Brand audience, voice, touch icon, theme colour and share image are `TBD` in `brand_manifest.ts`.

## Accepted for V1

- Team roles are enforced in the UI only, except tasks and Sales CRM.
