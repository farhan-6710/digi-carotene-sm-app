# Tasks

Current work. Plan and per-phase checklists: [REFACTOR_PLAN.md](../refactor/REFACTOR_PLAN.md). Update this file at the end of every step.

## Now

| # | Task | Status |
|---|------|--------|
| 0 | Audit, cleanup, docs, refactor plan | Done, committed |
| 1 | Phase 1 — Foundation and patterns | Done, committed |
| 2 | Phase 2 — Reference features | Done, committed |
| 3 | Phase 3 — Team operations and delivery | Done, committed |
| 4 | Phase 4 — Growth & analytics | Done, committed |
| 5 | Phase 5 — Client portal, CRM, PHP, final sweep | Done, committed |
| 6 | Owner-item cleanup (bugs, dead code, mock data, security in code, brand outside `src/`) | Done 2026-12-08 |
| 7 | Sales CRM feature work | Next |

## Brand strings outside `src/`

- PHP reads the agency name from `brandManifest.json` (`brandName()` / `brandManifest()` in `scripts/php/lib/bootstrap.php`); deploy copies the manifest next to the PHP files.
- The assistant edge function gets `brandName` / `assistantName` from `BRAND` in the request context.
- Kept on purpose: `resend_from` in `config.php` (must match the verified Resend domain), company email domains in `team-management/constants/adminSecurity.ts` (security rule, not copy), and old migrations (never edited).

## Waiting on the owner (only things code cannot do)

- [ ] **Apply migration `110_growth_accounts_rls.sql`** in Supabase, then **rotate the Meta and Google tokens** stored in `growth_ad_accounts` / `growth_organic_accounts` (they were readable with the public anon key).
- [ ] **Rotate `cron_secret`** in `public_html/php/config.php` and in the hosting cron URLs. The old value shipped in every JS bundle until 2026-12-08. Then delete the GitHub secret `VITE_GROWTH_PHP_CRON_SECRET` (no longer used).
- [ ] Delete `public_html/docs/` on Hostinger (deploy no longer uploads it; FTP deploy does not remove old files).
- [ ] **Smoke-test the live site while signed in** (I have no login). Focus on what changed on 2026-12-08:
  - Custom report email and CRM meeting invite (now signed-in team users only, no secret)
  - Growth: no Growth Reports page, no "Generate Report" button; campaign Changes tab shows "coming soon"
  - Reports: "in progress" counts; client names are no longer links
  - Team dashboard: Needs attention lists high priority first; stat cards without sparklines
  - Analytics → Posts: contribution graph shows this year's real posted posts
  - One digest cron run (brand name in subject) and one Pulse question
- [ ] Accepted for V1: team roles are enforced in the UI only (security finding 4).

## Done

- 2026-12-08 — Owner items resolved in code. Bugs: Needs attention sorts high priority first (same as the PHP digest); reports count every post not posted or scheduled as "in progress"; ad set learning back label; Meta spend keeps 2 decimals; report file names from `BRAND`. Removed fake UI: Growth Reports page and "Generate Report" demo toast, dummy client report page, contribution-graph mock (now real data), dashboard sparklines, campaign Changes mock (now a coming-soon tab). Removed ~60 unused exports and files (dead Meta sync helpers, unused services from complexity item 12, unused props / constants). Assistant tool runners moved to `services/growth/`. Security: report email and meeting invite check the Supabase session and team role (`requireTeamUser`), browser cron secret removed, deploy no longer uploads `docs/`, migration 110 for growth account RLS. Brand: PHP and the assistant read the manifest. Deleted `vercel.json`, `public/image.png`. `CLAUDE.md` draft dropped (`AGENTS.md` is the loaded rulebook). Gates: tsc, lint 0 problems, 319 tests, build, `php -l`, edge type-check.
- 2026-12-08 — Phase 5 complete: CRM pages and dialogs split (page hooks, `LeadsPageActions` / `LeadsPageToolbar` / `LeadsPageDialogs`, `LeadDetailDialogs`, `MyDayRowItem` without mutation, `LeadFilterSelect`, `LeadSortControl`, owner / follow-up fields, `useStageChangeForm`); PHP digests split into query / HTML files with shared `idsFromRows`, custom report helpers in `lib/customReport.php`; assistant edge function split (`request.ts`, `geminiStream.ts`, paid / organic tool files) with tests; `max-lines` is an error; `scripts/refactor/` deleted. Gates: tsc, lint 0 problems, 325 tests, build.

- 2026-12-07 — Phase 4 complete: every Growth & analytics file ≤ 120 lines. Gates: tsc, lint 0 errors / 19 `max-lines` (all Phase 5), 312 tests, build.
- 2026-12-07 — Phase 3 complete: shoot bookings (`shootClockUtils` / `shootSlotUtils` / `shootSlotChecks`, `ShootBookingActions`), analytics (sales types and props in `types/sales.ts` / `salesComponents.ts`; `salesPipelineMetrics` / `salesActivityMetrics`), reports (`reportsPaths`, `reportStatCards`, `ReportsTableRow`, URL param constants). Removed dead `buildTeamStatCards` (analytics) and deprecated `parseReportStatusesFromSearchParams`. Gates: tsc, lint 0 errors / 96 `max-lines`, 185 tests, build.
- 2026-12-07 — Phase 3 (partial): clients, team, notifications, post approvals, dashboard, chat, posts, production planner; shared hooks/components; docs moved into `docs/{product,engineering,refactor}`. Gates: tsc, lint 0 errors / 105 `max-lines`, 140 tests, build.

- 2026-12-07 — CORRECTIONS Round 2: form-dialog error fallbacks; option types in `types/`; `taskDialog.ts` split; `useProjectDialogState` left separate (remove toast order). Gates: tsc, lint 0/156, 88 tests, build.
- 2026-12-07 — Phase 2 complete: CORRECTIONS §1–3 (brand sole source, task patterns + `Result`/`useFormDialogState`, all listed tasks files ≤120); PLAYBOOK v2; gates: tsc clean, lint 0 errors / 157 `max-lines`, 88 tests, build OK.
- 2026-12-07 — Brand manifest (Step A): `brandManifest.json`, `BRAND` accessor, Vite `transformIndexHtml` for title/description only, `src/` hard-coded brand strings switched to `BRAND.*` (storage keys unchanged). D1 / MEMORY updated. Outside-`src/` leftovers listed above.
- 2026-12-07 — Phase 2 (continued): `TaskChat` wired to `useTaskChatMentions` + Header/MessageList/MentionPicker/Composer/`useTaskChatView`; `TaskDialog` / `SubtaskDialog` / `useTaskDialog` (+ mutations + save util) split with `useDialogConfirm`; Growth `query: any` → `applyMetricDateRange` / `DateFilterQuery`; fixed 3 `exhaustive-deps` warnings (`AssistantLauncher`, `useManageAccounts` ×2).
- 2026-12-07 — Phase 2 (partial): all services moved to `src/services/<domain>/` (D6); SM/dev/other project services, dialogs, hooks, tables de-duplicated (`ProjectTables`, `seatActions`, `SimpleProjectDialog`, `useProjectDialogState`, `ProjectDirectoryTable`); `useDialogConfirm`, `useBulkSelectColumns`; project feature files all ≤ 120; tasks services split (`tasksService` reads, `taskMutationsService`, `taskLinksService`, `taskNotifyService`, `taskProjectIdsService`, `taskColumns`, `subtaskColumns`), tasks types and utils split; 28 new tests.

- 2026-12-07 — Phase 1: `max-lines` lint rule; route tables in `app/routes/`; per-domain `DB` map; shadcn-only `shared/ui/`; 23 foundation files split to ≤ 120 lines; no Supabase outside `services/`; 14 new util tests; [PLAYBOOK.md](../refactor/PLAYBOOK.md) v1.
- 2026-12-07 — Removed 42 unreachable source files, 5 dead helpers, 2 dead prop types; removed `next-themes` and `@fontsource-variable/geist`. Merged `docs/README.md`, `docs/auth-and-features.md` and root `DESIGN.md` into `PRD`, `ARCHITECTURE`, `SECURITY`, `DESIGN`; added `RULES`, `MEMORY`, `TASKS`, `REFACTOR_PLAN`, `.env.example`.
