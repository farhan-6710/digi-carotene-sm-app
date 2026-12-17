# Tasks

Last updated: 2026-12-17 15:17 IST. Update after every change, with the date and time. History is in `git log`.

## Now

- Team roles are enforced in the database (Done, below). Check the first manager and sales logins when they are added.
- Tasks UI redesign (UI only): shell, All tasks, My Tasks, drawer and task page are live. Dialogs (step 4) not started.
- Live site: runs `main`. Database: migrations through `132` applied.

## Waiting on the owner

- [ ] Supabase: sign up once with a new email to check the confirmation email arrives (Resend as custom SMTP, `/auth?form-type=login` allow-listed). Then review existing users.
- [ ] Check the Tasks page on the live site, including the redesigned shell, lists, drawer and task page. Tell Sai the answers to D8–D10 and D19.
- [ ] Signed-in check of the CRM screens and restyled tables.
- [ ] Ask Pulse one question on the live site.
- [ ] Delete the Hostinger crons. Keep `public_html/php/config.php`.
- [ ] Google Ads: set the four Google secrets before connecting the first account ([GROWTH.md](./GROWTH.md#google-ads--agency-setup-once)).

## Done

| When (IST) | What |
|------------|------|
| 2026-12-17 15:17 | **Confirm email** is on in Supabase (checked) |
| 2026-12-17 15:15 | Team roles enforced in the database: migrations `131` and `132` applied, `growth-proxy` redeployed. Checked live with one login of each kind in use (admin, SM executive, editor, client, unlinked) and logged out. No manager or sales login exists yet; those roles were tested only in a local copy |
| 2026-12-17 | Unused root `.env` and `.env.local` removed; `VITE_*` GitHub secrets deleted |
| 2026-12-17 13:47 | `growth-proxy` token fix deployed and live site updated (`e6bba96`) |
| 2026-12-17 13:23 | Growth tokens out of the database: migration `130` applied; calls go through `growth-proxy`. Checked with Meta ads and Instagram; Facebook Pages and Google Ads are untested, as none are connected |
| 2026-12-17 13:19 | Deploys resumed; redesign, website leads and Growth proxy live (`6805a1d`) |
| 2026-12-17 | Website leads: migration `129` applied, test leads deleted, new Apps Script in place and `migrateOldTabs` run (confirmed by the owner). Site forms call `submit_website_lead`; every lead is also copied to the Google Sheet |
| 2026-12-17 | `supabase_publishable_key` set in local and server `config.php` |
| 2026-12-15 | Task manager phases 0–9 and 11 (migrations `113`–`128`) |
| 2026-12-08 | Assistant edge function deployed |

## Planned

- Task Phases 10 and 12 (inbox, reminders): parked 2026-12-15. Do not start unasked. Commit `e1783ac` is titled "phase 12" but only changed `.claude/settings.json`.
- Task Phases 13–18: not started.
- Pulse knowledge retrieval (RAG): proposal awaiting a decision ([brief](./product/Pulse_RAG_Manager_Brief.pdf)).

## Known gaps

- Reduced motion covers CSS animations and the theme toggle, not the Framer Motion transitions.
- Brand audience, voice, touch icon, theme colour and share image are `TBD` in `brand_manifest.ts`.
