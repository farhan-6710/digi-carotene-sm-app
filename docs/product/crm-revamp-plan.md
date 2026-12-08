# CRM revamp plan (Harmony-inspired)

Status: **implemented** (all 7 phases).

Changes from the plan while building:

- Meetings has Upcoming / Past only: the database has no "cancelled" meeting status.
- Fallback owner stays under Assignment rules.
- The import template is the column header row only (extra example rows would be imported as leads).
- Overview keeps the existing date filter instead of new period chips; the activity table has no "same point last period" figure.
- Today → Activity lists recently active leads.

Reference: `src/features/crm/ref-screenshots-from-harmony/` (14 screenshots). Harmony is a UX reference only: we take its tab layout, summary cards, chip filters and settings rail, and we skip features that do not fit a marketing agency's sales flow.

## 1. What we have today

- CRM routes: `/crm/my-day`, `/crm/leads` (list/board toggle), `/crm/leads/:id`, `/crm/won`.
- CRM settings live outside CRM: **Settings → CRM** tab (`src/features/settings/components/crm/*`): pipeline stages, assignment rules, follow-up defaults, 5 picklists.
- Sales reporting lives outside CRM: **Analytics → Sales** tab (`src/features/analytics/components/sales/*`).
- DB already has what most screens need: `leads`, `lead_*` activities, `lead_stage_history`, `crm_picklists`, `crm_settings`, `assignment_rules`, `crm_saved_views`, `crm_user_preferences`.

## 2. Target UX

One CRM area with a pill tab bar under the page header (same on every tab, synced to the URL, like Harmony). Sidebar CRM sub-items match the tabs.

| Tab | Route | Built from | Harmony ideas we take |
|-----|-------|-----------|------------------------|
| Today | `/crm/today` | My Day (renamed) | 4 stat cards (Overdue, Due today, No next step, Going cold); scope chips My leads / Everyone / one member (managers only); "What's due on…" date picker; To-do / Activity sub-tabs; "All caught up" empty state |
| Leads | `/crm/leads` | Leads list | Summary cards (All, New, In progress, Won, Lost & junk) with per-stage counts; status chips Active / Won / Lost / All / Deleted; filter pills Stage, Owner, Source, Service, Industry, Follow-up; search + sort; Export, Add lead |
| Board | `/crm/board` | Existing `LeadsBoard` | Chips Everyone / Mine and Any / Due today / This week / Overdue; "Open pipeline ₹X · weighted ₹Y"; 4 group cards (Early stage, Meetings, Proposals, Won this month); column header shows count, value and win % |
| Meetings | `/crm/meetings` | `lead_meetings` (new screen) | Upcoming / Past / Cancelled chips, Only mine; list grouped by day with lead link, time, venue/link, owner |
| Overview | `/crm/overview` | Analytics → Sales (moved) | Period chips (30 days, 90 days, This month, Last month, This quarter, This year) + owner select; KPI cards; Activity table Daily / Weekly / Monthly (new leads, calls, meetings booked, meetings done, proposals sent, won, lost) with "same point last period" |
| Settings | `/crm/settings?section=…` | Settings → CRM (moved) | Left rail of sections, one card per section, inline row editing |

Lead detail page (`/crm/leads/:id`) stays as it is, only restyled to match where needed.

### Settings sections (left rail)

| Section | Content | Change |
|---------|---------|--------|
| Pipeline stages | Rename, reorder, show/hide on board, **win %** per stage | Win % is new (powers weighted pipeline) |
| Lead sources | Rows: label, **channel** (Inbound / Outbound / Referral), on/off | Channel is new; marketing seed list added |
| Lost reasons | Rows: label, **applies to** (Lost / Junk / Both), on/off | "Applies to" is new; agency reasons seeded |
| Services | Rows: label, on/off | Same data, new row UI |
| Industries | Rows: label, on/off | Same data, new row UI |
| Cities | Rows: label, on/off | Same data, new row UI |
| Assignment rules | Existing rules editor | Moved only |
| Alerts & defaults | Fallback owner, follow-up offset, no-answer nudges, **lead goes cold after N days**, my notification toggles | Cold days is new; per-user toggles move here from Settings → General |
| Import | Choose file (existing import flow) + **Download template** (CSV built from current stages, sources, services, owners) | Template is new; Import button leaves the Leads toolbar |

Row pattern for every list section: text input (saves on blur), optional select, switch. No trash icon: values are switched off, never hard deleted (keeps old leads readable — same rule as migration 104). Admins edit; Sales Managers see it read-only (current rule).

### Not included (YAGNI)

- **Inbox** — we have no web-form / ad intake pipeline feeding a review queue. Leads go straight in.
- **Booking pages, week calendar, Intake forms & API** — need public booking + API keys; out of V1 scope.
- **Qualification scorecard** — needs 2 new tables (questions, answers) and a per-lead answers form. Win chance now comes from the stage (see sales-crm.md). Can be a later phase.
- **Temperature, Starred, Clock in, Quick actions** — no clear need; win chance + filters cover it.
- **Adding brand-new stages** — stage keys stay fixed (11 keys, DB check constraint, reports depend on them). Admins rename, reorder and hide instead.
- **Retainer months, phone country** — monthly value is already the unit we report.

## 3. Database (one migration, additive)

`scripts/migrations/111_crm_revamp.sql`:

```sql
alter table public.crm_picklists add column if not exists category text;
-- source: inbound | outbound | referral ; lost_reason: lost | junk | both ; others: null

alter table public.crm_settings
  add column if not exists cold_after_days integer not null default 14
  check (cold_after_days between 1 and 90);

-- Seeds (insert … on conflict (type, key) do nothing; update category where null):
-- sources: website_form, meta_ads, google_ads, instagram_dm, linkedin, whatsapp,
--          phone_call, email, google_business_profile, directory, existing_client,
--          referral, cold_call, event, other
-- lost reasons: budget, chose_another_agency, chose_freelancer, moved_in_house,
--          postponed, price_too_high, no_response, not_a_service_we_offer,
--          budget_too_small, wrong_location, not_real_requirement, other
```

- Stage win % goes inside the existing `crm_settings.stage_config` jsonb items (`{ key, label, visible, probability }`). No DDL.
- No new tables, no new RPCs, no RLS changes (new columns sit on tables that already have policies).
- `crm_user_preferences.leads_view` becomes unused (board is its own tab). The column stays; old migrations are never edited.
- Rollback: drop the two columns. Seeded rows are harmless.

## 4. Phases

Each phase ends with: `tsc`, `bun run lint` (120-line rule), `bun test`, `bun run build`, and a doc update. The signed-in browser check is yours (I cannot log in).

| # | Deliverable | Main files |
|---|-------------|------------|
| 1 | **Shell**: `CrmTabsNav` pill bar + per-tab `PageHeader`; routes `today`, `board`, `meetings`, `overview`, `settings`; redirects `my-day → today`, `won → leads?status=won`; sidebar items; board becomes its own page; list/board toggle removed | `constants/routes.ts`, `constants/navigation.ts`, `teamRoutes.tsx`, new `CrmTabsNav.tsx`, `pages/LeadsBoardPage.tsx` |
| 2 | **Settings tab + migration 111**: rail + sections; move existing cards from `features/settings/components/crm` into `features/crm`; new picklist row UI with category; stage win %; cold days; import section + template; remove Settings → CRM tab (redirect) | `features/crm/components/settings/*`, `crmSettingsService.ts`, `crmTables.ts`, `settingsTypes.ts` |
| 3 | **Leads + Board**: summary cards, status chips, filter pills; board summary cards, pipeline value, chips | `LeadsPageToolbar`, `LeadsFilterBar`, new `LeadsSummaryCards`, `LeadBoardColumn` |
| 4 | **Today**: stat cards, scope chips, date picker, To-do / Activity sub-tabs, empty state | `MyDayPage` → `TodayPage`, `useMyDayQuery`, `myDayService` |
| 5 | **Meetings**: list page + filters | new `MeetingsPage`, `useMeetingsQuery`, `leadMeetingsService` |
| 6 | **Overview**: move Sales dashboard into CRM, period chips, activity table; remove Analytics → Sales tab (redirect) | `features/analytics/components/sales/*` → `features/crm`, `salesDashboardService` |
| 7 | **Cleanup + docs**: delete dead code (Won page, view toggle, old settings panel), update `docs/product/sales-crm.md`, ARCHITECTURE code map, tests for new utils | — |

## 5. Breaking changes

- URLs: `/crm/my-day` and `/crm/won` redirect; bookmarks keep working.
- **Settings → CRM** and **Analytics → Sales** tabs disappear and redirect into CRM.
- Import moves from the Leads toolbar to CRM → Settings → Import.
- Per-user notification toggles move from Settings to CRM → Settings → Alerts & defaults.
- Migration 111 must be applied in Supabase **before** the phase-2 build is deployed, or settings saves fail on the new columns.

## 6. Open decisions (defaults used unless you say otherwise)

1. Skip Inbox, Scorecard, Booking pages — **skip** (above).
2. Lost reasons "applies to" uses our stages Lost / Junk (Harmony says "Not a fit") — **use Lost / Junk**, label Junk as "Junk / not a fit".
3. Meetings tab has no "New meeting" button; meetings are booked from a lead — **no button**.
