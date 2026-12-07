# Tasks

Current work. Plan and per-phase checklists: [REFACTOR_PLAN.md](../refactor/REFACTOR_PLAN.md). Update this file at the end of every step.

## Now

| # | Task | Status |
|---|------|--------|
| 0 | Audit, cleanup, docs, refactor plan | Done, committed |
| 1 | Phase 1 — Foundation and patterns | Done, committed |
| 2 | Phase 2 — Reference features | Done, committed |
| 3 | Phase 3 — Team operations and delivery | Done, uncommitted. Owner review |
| 4 | Phase 4 — Growth & analytics | Done, uncommitted. Owner review |
| 5 | Phase 5 — Client portal, CRM, PHP, final sweep | Not started |
| 6 | Sales CRM feature work | After Phase 5 |

## Brand strings not yet on the manifest (outside `src/`)

Owner decision needed before changing these (Step A left them alone):

- `supabase/functions/assistant/*` — “Digi Carotene” / Pulse instructions
- `scripts/php/*.php` — digest subjects, ICS PRODID, Resend from-name, report copy (`config.php` never touch)
- Future migrations that hard-code the agency name
- `team-management/constants/adminSecurity.ts` — company email domains (`digicarotene.com` / `.in`) are security rules, not brand copy; ask before moving them onto the manifest

## Waiting on the owner

- [ ] **Smoke-test the live site while signed in.** The refactor was pushed to `main` (deployed) with only the public home and login pages checked.
  - SM, dev and other projects: create, edit, delete; socials-only edit; bulk delete
  - Tasks, subtasks, task chat and project chat (@ and / mentions, edit, delete)
  - Clients, team members (including "End work and remove"), assignments
  - Posts calendar, day page, add posts, backdated post approval, notifications
  - Production planner: content cards (edit, approvals, shoot completed, duplicate, delete), lightbox, move to posts
  - Client portal: tasks, projects, plans
  - Shoot bookings: client booking dialog (date / start / end), team edit time, complete, cancel
  - Analytics: Employees, Clients and Sales tabs
  - Reports: date range, status filter, client report page and back link
  - Growth (both portals): Manage Accounts (connect / edit / remove organic + ads, cancel a sync), Refetch data, dashboard, content performance, campaign analytics and detail pages (campaign / ad set / ad, Prev / Next, demographic breakdowns, column picker), learning tabs (set / approve / reject benchmark, explain / log change drawers), custom report (generate, download, email), Pulse assistant (ask, tools, toasts)
- [ ] Commit the work done after the first push (planner, docs reorganisation).
- [ ] "Needs attention" on the team dashboard lists **low** priority first. Existing behaviour; confirm whether it is a bug.
- [ ] Reports count only `editing` as "not posted" (label "editing"); posts in `sent_for_approval`, `changes_suggested` etc. are in the total but in no bucket. Existing behaviour; confirm.
- [ ] Dead export `buildClientStatCards` in `features/analytics/utils/clientsAnalyticsCompute.ts` (the live one is in `client-portal`). Remove?
- [ ] Growth bugs found (kept as is): ad set learning back button reads literally "Back to {entityLabel}" (`GrowthAdsetLearningPage`); Meta spend is rounded to whole units (`parseSpend`) while Google keeps 2 decimals; "Generate Report" on Content / Campaign pages only shows a demo toast (`saveGrowthReport`); custom report file names hard-code "digi-carotene" instead of `BRAND`.
- [ ] Dead Meta sync code with no importers: `getMetaInsightSyncChunks`, `mergeInsightChunkIntoByDate` (+ helpers in `metaInsightPoints.ts`), `buildDailyMetricRows` (`metaDailyMetricRows.ts`). Remove?
- [ ] Growth tool runners and the custom report builder call services; the custom report builder moved to `services/growth/`, the assistant tools stay in `assistant/utils/`. Move those too?
- [ ] `deploy.yml` copies `docs/` to the public website. Stop copying it?
- [ ] Security findings from the 2026-12-07 audit (kept locally in `docs/engineering/security-findings.private.md`, not in git).
- [ ] Brand strings outside `src/` (see above).
- [ ] Mock data shown as real (complexity item 11) and dead service functions (item 12).
- [ ] Unclear files kept: `vercel.json`, `.vercel/`, `public/image.png`.
- [ ] `CLAUDE.md` (new) and the shortened `AGENTS.md` drafts.

## Done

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
