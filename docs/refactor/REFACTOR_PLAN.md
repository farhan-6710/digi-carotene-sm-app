# Refactor plan — simplicity first

Status: **Phase 1 done; Phase 2 done (2026-12-07) — waiting on owner smoke + commit.** Progress is tracked in [TASKS.md](./TASKS.md). Rules: [RULES.md](./RULES.md).

## Scope

- Whole app: team portal, client portal, public/auth/share pages, `src/services`, `src/shared`, `src/app`, PHP crons and the assistant edge function.
- Goal: every source file ≤ 120 lines, one consistent folder structure and naming, no duplicated logic, no `any`, docs that match the code.
- **Preserve all behaviour.** No new features, no visual changes, no DB / RLS / migration changes unless the owner approves.
- CRM feature work starts **after** Phase 5. Phase 5 leaves `features/crm` structured and ready for it.

## Working agreement

1. One phase at a time, in order. Inside a phase, small steps; run the checks after each step.
2. A phase is done only when every check below passes and touched docs are updated.
3. After each phase: stop, report (files changed, checks output, anything skipped), wait for owner review and commit.
4. Anything that changes behaviour, data, auth, RLS or an integration → ask first, record the answer in [MEMORY.md](./MEMORY.md).
5. Moves and renames first, then splits, then de-duplication. Never mix a move with a logic change in one step.

## Checks (every phase)

```bash
bun run lint                                   # 0 errors; warnings may only go down
bunx tsc -p tsconfig.app.json --noEmit         # pass
bun test                                       # all pass
bun run build                                  # pass
bun run lint 2>&1 | grep -c max-lines          # files over 120 lines: must go down every phase; 0 after Phase 5
grep -rn "@/services/supabaseClient" src | grep -v "^src/services/"   # must be empty (empty since Phase 1)
grep -rnE ":\s*any\b|as any|<any>" src                                # must be empty after Phase 2
grep -rn 'import("' src | grep -v "() => import"                    # inline import() types: fix in each phase's files; empty after Phase 5
```

Plus a manual smoke test of every page the phase touched, in both portals (sign in as a team user and a client user).

## Baseline (2026-12-07, after cleanup)

| Check | Result |
|-------|--------|
| `bun run lint` | 0 errors, 3 warnings (`react-hooks/exhaustive-deps` in `AssistantLauncher.tsx`, `useManageAccounts.ts` ×2) |
| `tsc` | pass |
| `bun test` | 30 pass, 0 fail (5 files) |
| `bun run build` | pass; chunk warning: `GrowthCustomReportBuilderPage` 1.2 MB (react-pdf), `index` 628 kB |
| Source | 1,131 `.ts/.tsx` files, ~95,600 lines |
| Files > 120 lines | **221** in `src` (+ 7 PHP / edge-function files) |

## Progress

| After | Files > 120 (`src`) | Tests | Lint | Notes |
|-------|--------------------:|------:|------|-------|
| Baseline | 221 | 30 | 0 errors, 3 warnings | |
| Phase 1 | 198 | 44 | 0 errors, 198 `max-lines` + 3 deps warnings | All 23 Phase 1 files ≤ 120. No Supabase outside `services/`. 5 `query: any` left (Phase 2). |
| Phase 2 (partial) | 172 | 72 | 0 errors | Services in domain folders (D6). Projects (SM/dev/other) done. Tasks: services, types, utils done; components/hooks/pages left. |
| Phase 2 | 157 | 88 | 0 errors | Brand manifest + corrections; tasks components/hooks/pages ≤120; `useFormDialogState`; PLAYBOOK v2. |

Cleanup done before this plan: 42 unreachable files removed (old CRM lead-activity UI, unused date filters, `useWindowedList`, `TaskAssigneePicker`, Growth mock constants, etc.), 5 dead helpers and 2 dead prop types removed, unused deps `next-themes` and `@fontsource-variable/geist` removed, docs consolidated.

## Phase overview

Phases 1–2 are the **pattern-setting phases** (run on the strongest model, Opus). They do the risky, judgement-heavy work and write [PLAYBOOK.md](./PLAYBOOK.md): one recipe per kind of split, with real before/after examples from this codebase. Phases 3–5 are **follow-the-playbook phases** (fine on a lighter model): apply the recipes area by area, with no new patterns. If a later phase meets a case the playbook does not cover, stop and ask; do not invent a pattern.

| Phase | Model | Area | Files | Lines | Files > 120 |
|-------|-------|------|------:|------:|------------:|
| 1 | Opus | Foundation + patterns: tooling, `app`, `shared`, core services, auth / account / settings / public / share / user-portal, shells; PLAYBOOK v1 | 263 | 15,909 | 23 |
| 2 | Opus | Reference features: SM / dev / other projects (de-duplication) and tasks (team + client, chat, subtasks); `any` removal; behaviour-sensitive lint fixes; PLAYBOOK v2 | 145 | 14,094 | 42 |
| 3 | Lighter | Team operations + delivery: clients, team, notifications, post approvals, team dashboard, chat, posts, production planner, shoot bookings, reports, analytics | 328 | 26,036 | 59 |
| 4 | Lighter | Growth & analytics + Growth services | 202 | 24,672 | 77 |
| 5 | Lighter | Client portal, CRM, PHP, assistant edge function, final sweep | 174 | 12,840 | 20 |

## Complexity list

1. `app/router.tsx` (625 lines) holds every route for every portal.
2. `services/db.ts` (647) is one map for all ~60 tables.
3. Type files far over the limit: Growth `types/types.ts` 698, CRM `types/types.ts` 600 + `types/components.ts` 476, `shared/types/components.ts` 331.
4. Three near-copies of the project feature (SM `projects-management`, `development-projects`, `other-projects`): dialogs, dialog hooks, services (428 / 331 / 318) and three team-seat services.
5. Services far over the limit: `metaService` 704, `growthAccountsService` 658, `tasksService` 580, `projectsService` 428, `postsService` 396, `campaignLearningService` 370.
6. Large components: `ProductionPlanContentCard` 789, `SetBenchmarkDrawer` 627, `TaskChat` 444, `ShellSidebar` 311.
7. Custom components mixed into the shadcn folder `shared/ui/`: `ComboBox`, `MonthSelector`, `MultiSelect`, `PasswordInput`, `PostStatusFilter`, `TagInput`.
8. Supabase imported outside services: `features/auth/utils/oauthPopup.ts`, `features/auth/pages/OAuthCallbackPage.tsx`.
9. `any` in 5 metric services (`query: any`); 39 `eslint-disable` / `@ts-*` comments.
10. Naming drift: `projects-management` means SM only; `team-portal` is the team dashboard; `*-management` suffix used on some features only; package name `modern-nav-dashboard`.
11. Mock data shipped as real UI: Analytics contribution graph (`shared/fixtures/sessionActivityMock.ts`), team dashboard sparklines (`shared/fixtures/sparklines.ts`), campaign Changes tab (`growth.../constants/learning/campaignChangesMock.ts`).
12. Dead service functions (DB / integration code, kept until owner OK): `upsertAdsetMetric`, `upsertAdCampaignMetric`, `upsertAdMetric`, `upsertAdsetMaster`, `upsertAdMaster`, `upsertPastPost`, `upsertDailyFollower`, `fetchInstagramProfileAccessToken`, `metaService` (`fetchInstagramInteractionTotals`, `fetchInstagramDashboardInsights`, `mergeIgMediaInsightValues`, `fetchInstagramMedia`, `fetchInstagramMediaInsights`, `fetchFacebookPostEngagement`), `createLeadAttachment`, `updateLeadAddress`, `fetchAllLeadFollowUps`, `fetchPendingApprovalsByIds`.

## Decisions

| # | Decision | Status |
|---|----------|--------|
| D1 | Brand: `brandManifest.json` + `BRAND` (`src/shared/constants/brand.ts`). CSS tokens remain visual-only. Owner override 2026-12-07. | Decided (override) |
| D2 | No DB, RLS or migration change inside the phases. Security findings are separate owner-approved tasks. | Decided |
| D3 | Add ESLint `max-lines` (120, warn) in Phase 1 for `src/**` except `src/shared/ui/[a-z]*` and tests; switch to `error` at the end of Phase 5. | Decided (Phase 1 go-ahead, 2026-12-07) |
| D4 | Routes split per portal: `app/routes/publicRoutes.tsx` (public, auth, share, user portal), `teamRoutes.tsx` + `teamPages.ts`, `clientRoutes.tsx`, `growthRoutes.tsx` (shared by both portals); `router.tsx` only assembles them. | Done in Phase 1 |
| D5 | `db.ts` split into per-domain maps under `services/db/` (e.g. `coreTables.ts`, `growthTables.ts`, `crmTables.ts`); `DB` keeps its current shape so call sites do not change. | Decided (Phase 1 go-ahead, 2026-12-07) |
| D6 | Services live in one folder per domain, one level deep: `services/<domain>/<name>Service.ts` (`auth`, `share`, `clients`, `team`, `projects`, `posts`, `production`, `tasks`, `chat`, `dashboard`, `notifications`, `analytics`, `crm`, `growth`). `supabaseClient.ts`, `db.ts` and `db/` stay at the top. Large services split into sibling files in the same folder. No sub-folders, no barrel `index.ts`. | Decided by owner 2026-12-07; all services moved in Phase 1 |
| D7 | Feature renames for clarity: `projects-management` → `sm-projects`, `development-projects` → `dev-projects`, `team-portal` → `team-dashboard`. Routes and URLs do **not** change. | Approved by owner 2026-12-07; done (folders renamed, imports updated) |
| D8 | Project duplication: share only identical pieces (team-seat service, shared dialog fields, status filters). No generic "any project type" abstraction. | Proposed |
| D9 | Custom components leave `shared/ui/` for `shared/components/`; `shared/ui/` becomes shadcn-only. | Decided (Phase 1 go-ahead, 2026-12-07) |
| D10 | Mock data stays visible (no behaviour change); fixtures move into the feature that uses them. Replacing or hiding them is a post-refactor owner decision. | Decided (Phase 1 go-ahead, 2026-12-07) |
| D11 | Large constant tables (e.g. `googleCampaignTypeMatrix.ts` 473) split by sub-domain; data unchanged. | Proposed |
| D12 | Tests: existing tests must keep passing. When a split extracts a pure util, add a small `bun test` for it if it has branching logic. | Applied in Phase 1 ([PLAYBOOK §10](./PLAYBOOK.md#10-testing-pure-utils)) |
| D13 | Phases 1–2 run on Opus and set every pattern in [PLAYBOOK.md](./PLAYBOOK.md); phases 3–5 may run on a lighter model and only apply the playbook. | Decided |

## Phase 1 — Foundation and patterns (Opus)

Sets the ground every other phase builds on. Output: a clean `app` / `shared` / core services layer and PLAYBOOK v1.

- [x] D3: ESLint `max-lines` (120, warn) so oversized files show in `bun run lint`.
- [x] D4: split `app/router.tsx` into per-portal route tables. *Pattern: route table.*
- [x] D5: split `services/db.ts` per domain; `DB.X.TABLE` / `DB.X.SELECT` call sites unchanged. *Pattern: per-domain table map.*
- [x] D9: move `ComboBox`, `MonthSelector`, `MultiSelect`, `PasswordInput`, `PostStatusFilter`, `TagInput` from `shared/ui/` to `shared/components/`. *Pattern: move with import update.*
- [x] Split `shared/types/components.ts` by component group. *Pattern: types split.*
- [x] Split `ShellSidebar`, `rbac.ts`, `StatsCards`, `DirectoryTable`, `DirectoryTableHeaderCell`, `AccountPasswordDialog`, `AccountHeader`, `PortalUserHeaderMenu`, `ShellNavSearch`, `PageTransitionProvider`, `useDateFiltersTwo`, `AuthPage`, `AuthProvider`, `AssignmentRuleDialog`. *Patterns: component split, hook split, provider split.*
- [x] Split `authService`, `shareService`; move the Supabase calls in `auth/utils/oauthPopup.ts` and `auth/pages/OAuthCallbackPage.tsx` into `authService`. *Pattern: service split.*
- [x] D10 (part): move `shared/fixtures/*` next to the features that use them; split the large fixture. *Pattern: constants/data split.*
- [x] Write PLAYBOOK v1 (recipes above + naming + the per-step check loop). → [PLAYBOOK.md](./PLAYBOOK.md)
- [x] Docs: ARCHITECTURE, DESIGN, RULES if anything changed.
- [x] Also done: `ThemeProvider` context split, shared `useSignOutConfirm` + `SignOutConfirmationModal` (was duplicated in `AccountHeader` and `PortalUserHeaderMenu`), inline `import()` types removed from `shared/types` (fixer: `scripts/refactor/fix-inline-imports.py`, delete in Phase 5).

## Phase 2 — Reference features (Opus)

Does the cross-feature and behaviour-sensitive work, and finishes two complete features as models for the rest.

- [x] D7 renames (approved 2026-12-07).
- [x] D8: de-duplicate SM / dev / other projects: shared team-seat service, shared dialog fields, shared status filters. Split the three project services, dialogs and dialog hooks. *Pattern: de-duplicate near-copies.*
- [x] `tasks-management` complete (services, types, utils, components, hooks, pages ≤ 120; team + client portals, chat, subtasks). *Pattern: full feature to the rules.*
- [x] Replace the 5 `query: any` parameters (Growth metric services) with typed query builders (`applyMetricDateRange` / `DateFilterQuery`). *Pattern: typing Supabase builders.*
- [x] Fix the 3 `exhaustive-deps` warnings (`useManageAccounts` ×2, `AssistantLauncher`) without changing behaviour. *Pattern: stable callbacks.*
- [x] PLAYBOOK v2: recipes for de-dupe, `useFormDialogState`, `useDialogConfirm`, `useBulkSelectColumns`, `taskColumns`, `applyMetricDateRange`, stable callbacks, brand manifest; feature-done checklist; links to `sm-projects` and `tasks-management`.
- [x] Docs: ARCHITECTURE / MEMORY / TASKS updated for brand + Phase 2; PRD / SECURITY unchanged (no path/security change).

## Phase 3 — Team operations and delivery (lighter model)

Follow PLAYBOOK. One feature per step, checks after each.

- [ ] `clients-management`, `team-management` (+ `clientsService`, `teamMembersService`).
- [ ] `notifications`, `post-approvals` (+ `notificationsService`, `postApprovalsService`).
- [ ] `team-portal` dashboard (+ `dashboardService`, `teamNeedsAttentionService`, `teamTodosService`).
- [ ] `chat` (+ `chatInboxService`, `projectMessagesService`).
- [ ] `posts-management` (+ `postsService`).
- [ ] `production-planner` (+ `productionPlansService`, items, team seats); `ProductionPlanContentCard` (789) uses the component-split recipe.
- [ ] `shoot-bookings` (+ `shootBookingsService`).
- [ ] `analytics`, `reports` (+ `reportsService`); D10: move the contribution-graph fixture into `analytics`.

## Phase 4 — Growth & analytics (lighter model)

Follow PLAYBOOK. Sub-area by sub-area: `accounts` → `dashboard` → `content` → `campaigns` → `learning` → `reports` → `assistant`.

- [ ] Split `types/types.ts` (698) and `types/components.ts` by sub-area (types-split recipe).
- [ ] Split services: `metaService` (704), `growthAccountsService` (658), backfill services, learning services, `googleAdsService`, metric services (service-split recipe).
- [ ] Split components, hooks, utils and constants over 120 (`SetBenchmarkDrawer` 627, `googleCampaignTypeMatrix` 473 per D11, `metaSyncMappers` 481, …).
- [ ] Docs: growth-integrations code map.

## Phase 5 — Client portal, CRM, final sweep (lighter model)

- [ ] `client-portal`: pages follow `Client*Page`; reuse shared feature components; split anything over 120.
- [ ] `crm`: split `types/types.ts` (600), `types/components.ts` (476), pages, dialogs and the lead services. CRM tests stay green; the folder is ready for feature work.
- [ ] PHP: split `lib/taskDigest.php`, `lib/digest.php`, `lib/supabase.php`, `send_custom_report.php`. Edge function: split `assistantTools.ts`, `index.ts`, `gemini.ts`.
- [ ] Remove dead service functions from complexity item 12 (only if approved).
- [ ] D3: `max-lines` → `error`. Files over 120 = 0. No `any`. No Supabase outside services.
- [ ] Delete `scripts/refactor/` (refactor-only helpers).
- [ ] Full docs pass; [TASKS.md](./TASKS.md) moves on to CRM work.

## Audit — files over 120 lines

Snapshot 2026-12-07. Excludes shadcn primitives (`src/shared/ui/[a-z]*`) and tests. Paths relative to `src/`.

### Phase 1 — Foundation

| Lines | File |
|------:|------|
| 647 | `services/db.ts` |
| 625 | `app/router.tsx` |
| 379 | `shared/fixtures/sessionActivityMock.ts` |
| 331 | `shared/types/components.ts` |
| 311 | `shared/components/ShellSidebar.tsx` |
| 261 | `shared/utils/rbac.ts` |
| 257 | `shared/ui/ComboBox.tsx` |
| 246 | `shared/ui/MultiSelect.tsx` |
| 194 | `shared/components/account/AccountPasswordDialog.tsx` |
| 191 | `services/auth/authService.ts` |
| 189 | `shared/components/DirectoryTable.tsx` |
| 164 | `shared/components/StatsCards.tsx` |
| 162 | `shared/hooks/useDateFiltersTwo.ts` |
| 162 | `services/share/shareService.ts` |
| 160 | `features/auth/pages/AuthPage.tsx` |
| 139 | `shared/providers/PageTransitionProvider.tsx` |
| 138 | `features/auth/providers/AuthProvider.tsx` |
| 133 | `features/settings/components/crm/AssignmentRuleDialog.tsx` |
| 130 | `shared/components/account/AccountHeader.tsx` |
| 125 | `shared/components/PortalUserHeaderMenu.tsx` |
| 124 | `shared/ui/MonthSelector.tsx` |
| 124 | `shared/components/ShellNavSearch.tsx` |
| 123 | `shared/components/DirectoryTableHeaderCell.tsx` |

### Phase 2 — Reference features

| Lines | File |
|------:|------|
| 580 | `services/tasks/tasksService.ts` |
| 444 | `features/tasks-management/components/TaskChat.tsx` |
| 428 | `services/projects/projectsService.ts` |
| 331 | `services/projects/devProjectsService.ts` |
| 318 | `services/projects/otherProjectsService.ts` |
| 298 | `features/tasks-management/utils/taskChatMentionUtils.ts` |
| 292 | `features/tasks-management/components/TaskDialog.tsx` |
| 268 | `features/sm-projects/pages/ProjectDetailPage.tsx` |
| 256 | `features/sm-projects/hooks/useProjectDialog.ts` |
| 255 | `features/tasks-management/types/components.ts` |
| 253 | `features/tasks-management/components/SubtaskDialog.tsx` |
| 250 | `features/dev-projects/components/DevProjectDialog.tsx` |
| 230 | `features/tasks-management/components/TaskMemberSelects.tsx` |
| 229 | `features/tasks-management/hooks/useTaskDialog.ts` |
| 226 | `features/tasks-management/hooks/useSubtaskDialog.ts` |
| 214 | `features/sm-projects/components/ProjectDialog.tsx` |
| 207 | `features/dev-projects/hooks/useDevProjectDialog.ts` |
| 206 | `features/other-projects/hooks/useOtherProjectDialog.ts` |
| 201 | `features/other-projects/components/OtherProjectDialog.tsx` |
| 199 | `features/tasks-management/utils/taskDb.ts` |
| 182 | `features/sm-projects/utils/projectFormUtils.ts` |
| 181 | `services/tasks/subtasksService.ts` |
| 177 | `features/tasks-management/components/ProjectTasksSection.tsx` |
| 176 | `features/tasks-management/pages/TasksManagementPage.tsx` |
| 176 | `features/tasks-management/components/TasksTable.tsx` |
| 175 | `features/tasks-management/utils/taskAccessUtils.ts` |
| 169 | `features/tasks-management/pages/TaskDetailPage.tsx` |
| 162 | `features/tasks-management/hooks/useTaskChat.ts` |
| 161 | `features/sm-projects/types/components.ts` |
| 157 | `features/sm-projects/components/ClientProjectsSection.tsx` |
| 154 | `features/sm-projects/components/ProjectCommitmentsTable.tsx` |
| 152 | `features/tasks-management/components/TaskProjectSelect.tsx` |
| 149 | `features/tasks-management/types/types.ts` |
| 138 | `features/sm-projects/components/ProjectPostsTable.tsx` |
| 135 | `features/tasks-management/components/TaskChatMessage.tsx` |
| 133 | `features/tasks-management/hooks/useTaskTabFilter.ts` |
| 133 | `features/sm-projects/components/ProjectsTable.tsx` |
| 133 | `features/other-projects/components/OtherProjectsTable.tsx` |
| 133 | `features/dev-projects/components/DevProjectsTable.tsx` |
| 130 | `features/dev-projects/components/DevProjectProfileCard.tsx` |
| 126 | `features/tasks-management/components/TasksTableRow.tsx` |
| 121 | `features/tasks-management/components/TaskDetailSummary.tsx` |

### Phase 3 — Team operations and delivery

| Lines | File |
|------:|------|
| 789 | `features/production-planner/components/ProductionPlanContentCard.tsx` |
| 396 | `services/posts/postsService.ts` |
| 356 | `services/team/teamMembersService.ts` |
| 343 | `services/production/productionPlansService.ts` |
| 270 | `features/production-planner/pages/ProductionPlanDetailPage.tsx` |
| 261 | `services/posts/postApprovalsService.ts` |
| 259 | `features/production-planner/components/ProductionPlanDialog.tsx` |
| 229 | `features/team-dashboard/components/TeamTodosPanel.tsx` |
| 221 | `features/team-dashboard/components/TeamPostingChart.tsx` |
| 220 | `features/production-planner/components/ProductionPlansTable.tsx` |
| 219 | `features/production-planner/components/ProductionPlanContentsList.tsx` |
| 214 | `features/posts-management/hooks/useAddPostsPage.ts` |
| 214 | `features/notifications/hooks/useNotificationsInbox.ts` |
| 207 | `features/posts-management/types/components.ts` |
| 203 | `features/reports/utils/reportsUtils.ts` |
| 201 | `features/team-dashboard/hooks/useTeamDashboardQuery.ts` |
| 201 | `features/posts-management/utils/postDialogMutations.ts` |
| 194 | `features/production-planner/hooks/useMoveContentsToPosts.ts` |
| 190 | `features/production-planner/components/ProductionPlanContentLightbox.tsx` |
| 188 | `services/dashboard/teamNeedsAttentionService.ts` |
| 186 | `features/posts-management/hooks/usePostDialog.ts` |
| 184 | `features/posts-management/utils/postScheduleUtils.ts` |
| 184 | `features/analytics/types/types.ts` |
| 183 | `features/chat/components/ChatMiniWindow.tsx` |
| 183 | `features/analytics/utils/salesMetrics.ts` |
| 178 | `features/team-management/hooks/useTeamMemberDialog.ts` |
| 176 | `services/chat/chatInboxService.ts` |
| 174 | `features/team-dashboard/components/TeamTodoDialog.tsx` |
| 173 | `features/posts-management/components/PostDetailSummary.tsx` |
| 172 | `features/production-planner/hooks/useProductionPlanDialog.ts` |
| 170 | `features/team-management/pages/TeamMemberDetailPage.tsx` |
| 164 | `features/shoot-bookings/utils/shootSlotUtils.ts` |
| 161 | `features/chat/hooks/useProjectChat.ts` |
| 159 | `features/clients-management/hooks/useClientDialog.ts` |
| 158 | `features/posts-management/pages/PostDetailPage.tsx` |
| 156 | `features/team-management/components/TeamMemberDialog.tsx` |
| 155 | `features/posts-management/utils/postFormUtils.ts` |
| 150 | `services/production/productionPlanTeamMembersService.ts` |
| 149 | `services/clients/clientsService.ts` |
| 149 | `features/reports/utils/reportsUrlParams.ts` |
| 147 | `services/production/productionPlanItemsService.ts` |
| 145 | `features/production-planner/types/components.ts` |
| 144 | `features/posts-management/pages/PostsManagementPage.tsx` |
| 143 | `features/team-dashboard/hooks/useTeamTodoDialog.ts` |
| 143 | `features/clients-management/components/ClientsTable.tsx` |
| 142 | `features/posts-management/pages/PostsDayPage.tsx` |
| 141 | `features/team-management/hooks/useTeamMemberDetailQuery.ts` |
| 141 | `features/post-approvals/components/PostApprovalsTable.tsx` |
| 140 | `features/posts-management/components/DayPostsTable.tsx` |
| 140 | `features/analytics/utils/teamAnalyticsCompute.ts` |
| 137 | `features/reports/components/ReportsTable.tsx` |
| 137 | `features/posts-management/components/PostsWeekDayCell.tsx` |
| 131 | `features/analytics/types/components.ts` |
| 127 | `features/clients-management/components/ClientsTableRow.tsx` |
| 127 | `features/chat/components/ProjectChatSection.tsx` |
| 125 | `features/posts-management/hooks/usePostsListDateRange.ts` |
| 122 | `features/team-management/components/TeamMemberActiveProjectsSection.tsx` |
| 122 | `features/shoot-bookings/components/ShootBookingsTable.tsx` |
| 122 | `features/posts-management/components/PostContentDetails.tsx` |

### Phase 4 — Growth & analytics

| Lines | File |
|------:|------|
| 704 | `services/growth/metaService.ts` |
| 698 | `features/growth-and-analytics/types/types.ts` |
| 658 | `services/growth/growthAccountsService.ts` |
| 627 | `features/growth-and-analytics/components/learning/SetBenchmarkDrawer.tsx` |
| 481 | `features/growth-and-analytics/utils/meta/metaSyncMappers.ts` |
| 473 | `features/growth-and-analytics/constants/campaigns/googleCampaignTypeMatrix.ts` |
| 370 | `services/growth/campaignLearningService.ts` |
| 353 | `services/growth/googleAdBackfillService.ts` |
| 348 | `services/growth/adsetLearningService.ts` |
| 337 | `features/growth-and-analytics/hooks/accounts/useManageAccounts.ts` |
| 332 | `features/growth-and-analytics/utils/reports/buildCustomReportDocument.ts` |
| 325 | `features/growth-and-analytics/assistant/utils/assistantTools.ts` |
| 301 | `features/growth-and-analytics/utils/learning/autoBenchmark.ts` |
| 295 | `features/growth-and-analytics/utils/content/facebookOrganicMetrics.ts` |
| 295 | `features/growth-and-analytics/components/accounts/AdAccountDialog.tsx` |
| 270 | `features/growth-and-analytics/utils/campaigns/campaignDemographicBreakdown.ts` |
| 268 | `services/growth/adBackfillService.ts` |
| 267 | `features/growth-and-analytics/assistant/hooks/useAssistant.ts` |
| 264 | `features/growth-and-analytics/components/tables/CampaignDailyMetricsTable.tsx` |
| 258 | `features/growth-and-analytics/hooks/learning/useAdsetLearning.ts` |
| 252 | `features/growth-and-analytics/types/components.ts` |
| 251 | `features/growth-and-analytics/components/custom-report/CustomReportBuilderForm.tsx` |
| 245 | `features/growth-and-analytics/hooks/learning/useCampaignLearning.ts` |
| 241 | `services/growth/adCampaignMetricsService.ts` |
| 230 | `features/growth-and-analytics/utils/campaigns/campaignMetrics.ts` |
| 229 | `features/growth-and-analytics/utils/learning/buildCampaignLearningView.ts` |
| 222 | `features/growth-and-analytics/components/learning/LearningPerformanceChart.tsx` |
| 217 | `features/growth-and-analytics/components/tables/AdsTable.tsx` |
| 215 | `services/growth/googleAdsService.ts` |
| 215 | `features/growth-and-analytics/assistant/utils/assistantOrganicTools.ts` |
| 206 | `features/growth-and-analytics/pages/GrowthAdDetailPage.tsx` |
| 204 | `features/growth-and-analytics/hooks/reports/useCustomReportBuilder.ts` |
| 203 | `services/growth/pastPostsMetricsService.ts` |
| 195 | `features/growth-and-analytics/pages/GrowthCampaignDetailPage.tsx` |
| 193 | `features/growth-and-analytics/components/tables/AdDailyMetricsTable.tsx` |
| 190 | `services/growth/adMetricsService.ts` |
| 187 | `services/growth/instagramBackfillService.ts` |
| 186 | `services/growth/adsetMetricsService.ts` |
| 186 | `features/growth-and-analytics/pages/GrowthAdsetDetailPage.tsx` |
| 182 | `features/growth-and-analytics/pages/GrowthAdsetLearningPage.tsx` |
| 179 | `features/growth-and-analytics/components/learning/ExplainChangeDrawer.tsx` |
| 177 | `features/growth-and-analytics/providers/GrowthSelectedAccountProvider.tsx` |
| 177 | `features/growth-and-analytics/pages/GrowthCampaignLearningPage.tsx` |
| 172 | `features/growth-and-analytics/components/accounts/OrganicAccountDialog.tsx` |
| 171 | `features/growth-and-analytics/components/custom-report/CustomReportPdfDocument.tsx` |
| 168 | `features/growth-and-analytics/components/tables/ContentPostsTable.tsx` |
| 159 | `features/growth-and-analytics/pages/GrowthContentPerformancePage.tsx` |
| 156 | `features/growth-and-analytics/components/custom-report/CustomReportEmailModal.tsx` |
| 155 | `features/growth-and-analytics/pages/GrowthAdLearningPage.tsx` |
| 153 | `features/growth-and-analytics/components/learning/LogPlannedChangeDrawer.tsx` |
| 150 | `features/growth-and-analytics/hooks/dashboard/useGrowthDashboard.ts` |
| 145 | `features/growth-and-analytics/components/google-campaigns/GoogleCampaignDailyMetricsTable.tsx` |
| 144 | `features/growth-and-analytics/assistant/components/AssistantLauncher.tsx` |
| 143 | `features/growth-and-analytics/components/charts/GrowthSpendChart.tsx` |
| 142 | `features/growth-and-analytics/components/learning/CampaignChangesFilters.tsx` |
| 141 | `features/growth-and-analytics/components/learning/LearningBenchmarkStrip.tsx` |
| 140 | `features/growth-and-analytics/pages/GrowthDashboardPage.tsx` |
| 140 | `features/growth-and-analytics/hooks/campaigns/useGrowthCampaignDemographicBreakdown.ts` |
| 138 | `features/growth-and-analytics/utils/campaigns/googleCampaignDailyMetrics.ts` |
| 135 | `features/growth-and-analytics/constants/shared/growthPlatformConfig.ts` |
| 132 | `features/growth-and-analytics/components/detail/GrowthAdsetProfileCard.tsx` |
| 131 | `services/growth/adsetsService.ts` |
| 130 | `features/growth-and-analytics/components/tables/CampaignTable.tsx` |
| 129 | `features/growth-and-analytics/utils/campaigns/adHierarchyMetrics.ts` |
| 129 | `features/growth-and-analytics/assistant/components/AssistantRichText.tsx` |
| 127 | `features/growth-and-analytics/components/learning/CampaignChangesTable.tsx` |
| 127 | `features/growth-and-analytics/components/detail/GrowthAdProfileCard.tsx` |
| 126 | `features/growth-and-analytics/utils/campaigns/adMetaParsing.ts` |
| 124 | `features/growth-and-analytics/utils/content/contentMetrics.ts` |
| 124 | `features/growth-and-analytics/components/google-campaigns/GoogleCampaignTypeShell.tsx` |
| 124 | `features/growth-and-analytics/components/detail/GrowthPostProfileCard.tsx` |
| 124 | `features/growth-and-analytics/assistant/components/AssistantMessages.tsx` |
| 123 | `services/growth/adsService.ts` |
| 123 | `features/growth-and-analytics/hooks/campaigns/useGrowthCampaigns.ts` |
| 123 | `features/growth-and-analytics/components/detail/GrowthCampaignProfileCard.tsx` |
| 122 | `features/growth-and-analytics/pages/GrowthCampaignAnalyticsPage.tsx` |
| 122 | `features/growth-and-analytics/hooks/content/useGrowthContentPerformance.ts` |

### Phase 5 — Client portal + CRM

| Lines | File |
|------:|------|
| 600 | `features/crm/types/types.ts` |
| 476 | `features/crm/types/components.ts` |
| 356 | `services/crm/leadActivitiesService.ts` |
| 234 | `features/crm/components/LeadConvertDialog.tsx` |
| 203 | `services/crm/leadsService.ts` |
| 199 | `features/crm/pages/LeadsManagementPage.tsx` |
| 189 | `features/crm/pages/LeadDetailPage.tsx` |
| 160 | `features/crm/components/MyDaySection.tsx` |
| 151 | `features/crm/utils/leadImportUtils.ts` |
| 142 | `features/crm/utils/leadActivityFormUtils.ts` |
| 134 | `features/crm/components/LeadMergeDialog.tsx` |
| 134 | `features/client-portal/providers/ClientPortalProvider.tsx` |
| 132 | `features/crm/components/LeadDetailHeader.tsx` |
| 131 | `features/crm/constants/leadList.ts` |
| 130 | `features/crm/components/LeadsFilterBar.tsx` |
| 130 | `features/crm/components/LeadDetailMetaFields.tsx` |
| 128 | `features/crm/components/LeadStageChangeDialog.tsx` |
| 125 | `features/client-portal/pages/ClientTaskDetailPage.tsx` |
| 123 | `services/crm/crmSettingsService.ts` |
| 123 | `features/crm/hooks/useLeadCloseFlow.ts` |

### Outside `src`

| Lines | File |
|------:|------|
| 271 | `scripts/php/lib/taskDigest.php` |
| 169 | `supabase/functions/assistant/assistantTools.ts` |
| 166 | `scripts/php/lib/digest.php` |
| 150 | `supabase/functions/assistant/index.ts` |
| 148 | `scripts/php/lib/supabase.php` |
| 146 | `scripts/php/send_custom_report.php` |
| 123 | `supabase/functions/assistant/gemini.ts` |
