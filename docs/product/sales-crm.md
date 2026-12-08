# Sales CRM — implementation plan & progress

Source: `docs/product/specs/Digi Carotene Sales CRM - Developer Spec v1.pdf` (R1a + R1b). R2 is out of scope; the data model leaves room for it.

## Decisions taken (spec "open decisions")

| ID | Decision used | Change it in |
|----|---------------|--------------|
| D1 | All 11 stages from the spec, Meeting stays a stage. Admins can rename/reorder/hide on board. | CRM → Settings → Pipeline stages |
| D2 | Fallback owner = `crm_settings.fallback_owner_id`; if empty, the oldest admin. Migrated leads have no creator, so they all go to the fallback owner. | Set it before running `106` |
| D3 | `advertisement` → Meta Ads. Old value copied to `campaign`. | Edit `106` before running |
| D4 | Win chance comes from the stage’s win % (CRM settings → Pipeline) and shows as a progress bar on each lead. Defaults: New 5, Attempting 10, Nurture 15, Contacted 20, Qualified 40, Meeting 55, Proposal Sent 75, Negotiation 90, Won 100, Lost and Junk 0. It replaces the manual 1–5 score; the `leads.lead_score` column stays but is unused. | — |
| D5 | Sign-up stays open but new accounts land in `/user-portal` with no access until an admin links them (already the case). | — |
| D6 | Admin assigns Sales Manager / Sales Executive in Team Management. | Team Management |

Picklist values (source, industry, service, lost reason) are stored as stable `key` text, not uuid FKs, so renaming a label never breaks reports (same idea the spec uses for stage keys).

## Phases

| Phase | Scope | Status |
|-------|-------|--------|
| 0 | Plan, migrations `103`–`109`, types, constants, services, RBAC | Done (SQL verified in PGlite: 60 checks) |
| 1 | E1 stages + Kanban + Won page, E2 ownership | Done |
| 2 | E4 follow-ups, outcomes, My Day, reminders | Done |
| 3 | E6 lead form + detail (quick actions, timeline, history, merge), E3 convert to client | Done |
| 4 | E5 filters, saved views, columns, bulk, import, export, duplicates | Done |
| 5 | E7 settings (pipeline, picklists, rules, defaults), audit log page, roles | Done |
| 6 | E8 Sales dashboard + main dashboard tiles | Done |
| 7 | Bugs BUG-1…9, docs, typecheck, lint, tests, build | Done |

Completion criteria per phase: matches spec acceptance criteria, permissions enforced in RLS, loading/empty/error states, works at 375 px, lint + build pass.

## CRM tabs (Harmony-inspired revamp)

| Tab | Route | What it does |
|-----|-------|--------------|
| Today | `/crm/today` | Overdue, due today, no next step, going cold; My leads / Everyone / one person; pick a date; To-do and Activity views |
| Leads | `/crm/leads` | Summary cards, Active / Won / Lost / All / Deleted chips, filters, export |
| Board | `/crm/board` | Drag by stage; open and weighted pipeline value (stage win %) |
| Meetings | `/crm/meetings` | Upcoming / past meetings from leads, "Only mine" |
| Overview | `/crm/overview` | Sales dashboard (was Analytics → Sales) plus daily / weekly / monthly activity |
| Settings | `/crm/settings` | Stages and win %, sources, lost reasons, services, industries, cities, assignment rules, alerts and defaults, import with template |

Old URLs redirect: `/crm/my-day`, `/crm/won`, `/settings?tab=crm`, `/analytics?tab=sales`. Needs migration `111`. The "UX polish" notes below describe the first CRM cut.

## UX polish (post-launch)

Journey fixes shipped after the first CRM cut:

- Sales roles land on **My Day**; `/team-portal/crm` redirects there. Parent CRM nav points at My Day; child label is **Leads** (not “Leads Management”).
- Convert stays on the lead for sales roles (Clients is outside their shell). Won list has a **Convert** CTA. Soft-delete leaves the detail page for the Deleted view.
- Lead detail: labeled Stage / Owner / Next follow-up (editable) / Days in stage; Log activity + Timeline section titles.
- Leads list: Directory pagination (30/page); **Export** next to Import (exports the filtered set); merge field labels are human-readable.
- Mobile board: per-card stage picker (no HTML5 drag). Desktop keeps drag-and-drop.
- My Day new leads: **Log first contact** opens the call outcome dialog.

Public contact form opens `mailto:info@digicarotene.com` with the form fields (no fake success toast). Settings → General toggles (except theme) persist in `localStorage`; **Compact sidebar** seeds the shell collapsed state.

Analytics / Reports / Growth remain separate routes (different products). Nav labels for Posts / Tasks / Projects match page titles.

## Manual setup

Migrations `103`–`109` are already applied. Remaining steps before sales people use it:

1. In Team Management, set people to Sales Manager or Sales Executive. Turn on **On leave** when someone should be skipped by round-robin.
2. CRM → Settings: set the fallback owner, then rename stages or edit the dropdown lists if the seeded ones are not enough.
3. Deploy the frontend. Migration `108` changed who can read `clients`, so the old build should not stay live.
4. On Hostinger, add three crons (see `docs/engineering/deploy.md`): reminders every 5 minutes, the overdue digest at 10:00 IST, and the daily purge.
5. Meeting invite emails need `VITE_GROWTH_PHP_BASE_URL` pointing at the `php/` folder, and `send_meeting_invite.php` deployed with the other PHP scripts.
6. Admins should use a `@digicarotene.com` email and turn on 2FA in Supabase. The app can only see the signed-in user's own MFA.
7. Review `select * from crm_migration_review;` and fix any lead that landed in the wrong stage.

## Follow-up quick picks

Tomorrow, In 3 days and Next Monday set the date. The time starts at 11 AM and can be changed to any half hour from 10 AM to 7 PM (IST).
