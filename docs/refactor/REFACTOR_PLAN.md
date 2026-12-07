# Refactor plan — simplicity first

Status: **Complete (2026-12-08).** All five phases done. 0 files over 120 lines (from 221); `max-lines` is now an ESLint error. Open owner items are in [TASKS.md](../engineering/TASKS.md).

## Scope

- Whole app: team portal, client portal, public/auth/share pages, `src/services`, `src/shared`, `src/app`, PHP crons and the assistant edge function.
- Goal: every source file ≤ 120 lines, one consistent folder structure and naming, no duplicated logic, no `any`, docs that match the code.
- **Preserve all behaviour.** No new features, no visual changes, no DB / RLS / migration changes unless the owner approves.
- CRM feature work starts **after** Phase 5. Phase 5 leaves `features/crm` structured and ready for it.

## Working agreement

1. One phase at a time, in order. Inside a phase, small steps; run the checks after each step.
2. A phase is done only when every check below passes and touched docs are updated.
3. After each phase: stop, report (files changed, checks output, anything skipped), wait for owner review and commit.
4. Anything that changes behaviour, data, auth, RLS or an integration → ask first, record the answer in [MEMORY.md](../engineering/MEMORY.md).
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
| Phase 3 (partial) | 105 | 140 | 0 errors | Clients, team, notifications, approvals, dashboard, chat, posts, production planner done. Shared hooks and components. Committed to `main` up to the content card (`f04cfe6`); later work uncommitted. |
| Phase 3 | 96 | 185 | 0 errors | Shoot bookings, analytics, reports done. Tests added before each util split. Two dead utils removed. |
| Phase 4 | 19 | 312 | 0 errors | Growth & analytics: types, services (Meta / Google code moved unchanged), accounts, dashboard, content, campaigns, learning, reports, assistant. Near-copies merged (backfill modal, learning mappers and actions, spend neighbours, backfill save, detail pager/header, report save). All `src` imports use `@/`. |
| Phase 5 | 0 | 325 | 0 problems | CRM, client portal, PHP digests and custom report, assistant edge function. `max-lines` → error. Two loaders moved to `useFetch`; every remaining lint disable has a reason. Refactor helper script deleted. |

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

Found at the start of the refactor. Paths and line counts are the baseline ones; several items are now resolved.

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
11. **Resolved 2026-12-08.** Mock data shipped as real UI: Analytics contribution graph (`shared/fixtures/sessionActivityMock.ts`), team dashboard sparklines (`shared/fixtures/sparklines.ts`), campaign Changes tab (`growth.../constants/learning/campaignChangesMock.ts`).
12. **Resolved 2026-12-08 (removed).** Dead service functions: `upsertAdsetMetric`, `upsertAdCampaignMetric`, `upsertAdMetric`, `upsertAdsetMaster`, `upsertAdMaster`, `upsertPastPost`, `upsertDailyFollower`, `fetchInstagramProfileAccessToken`, `metaService` (`fetchInstagramInteractionTotals`, `fetchInstagramDashboardInsights`, `mergeIgMediaInsightValues`, `fetchInstagramMedia`, `fetchInstagramMediaInsights`, `fetchFacebookPostEngagement`), `createLeadAttachment`, `updateLeadAddress`, `fetchAllLeadFollowUps`, `fetchPendingApprovalsByIds`.

## Decisions

| # | Decision | Status |
|---|----------|--------|
| D1 | Brand: `brandManifest.json` + `BRAND` (`src/shared/constants/brand.ts`). CSS tokens remain visual-only. Owner override 2026-12-07. | Decided (override) |
| D2 | No DB, RLS or migration change inside the phases. Security findings are separate owner-approved tasks. | Decided |
| D3 | Add ESLint `max-lines` (120, warn) in Phase 1 for `src/**` except `src/shared/ui/[a-z]*` and tests; switch to `error` at the end of Phase 5. Done 2026-12-08. | Decided (Phase 1 go-ahead, 2026-12-07) |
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

- [x] `clients-management`, `team-management` (+ `clientsService`, `teamMembersService`).
- [x] `notifications`, `post-approvals` (+ `notificationsService`, `postApprovalsService`).
- [x] `team-portal` dashboard (+ `dashboardService`, `teamNeedsAttentionService`, `teamTodosService`).
- [x] `chat` (+ `chatInboxService`, `projectMessagesService`).
- [x] `posts-management` (+ `postsService`).
- [x] `production-planner` (+ `productionPlansService`, items, team seats); `ProductionPlanContentCard` (789) uses the component-split recipe.
- [x] `shoot-bookings` (+ `shootBookingsService`).
- [x] `analytics`, `reports` (+ `reportsService`). (D10 fixture move already done.) Reports keep their own URL sync: `useUrlParam` does not fit (local state seeded from the URL, multi-value status, two-param range).

## Phase 4 — Growth & analytics (lighter model)

Follow PLAYBOOK. Sub-area by sub-area: `accounts` → `dashboard` → `content` → `campaigns` → `learning` → `reports` → `assistant`.

- [x] Split `types/types.ts` (698) and `types/components.ts` by sub-area (types-split recipe).
- [x] Split services: `metaService` (704), `growthAccountsService` (658), backfill services, learning services, `googleAdsService`, metric services (service-split recipe).
- [x] Split components, hooks, utils and constants over 120 (`SetBenchmarkDrawer` 627, `googleCampaignTypeMatrix` 473 per D11, `metaSyncMappers` 481, …).
- [x] Docs: growth-integrations code map.

## Phase 5 — Client portal, CRM, final sweep (lighter model)

- [x] `client-portal`: pages follow `Client*Page`; reuse shared feature components; split anything over 120.
- [x] `crm`: split `types/types.ts` (600), `types/components.ts` (476), pages, dialogs and the lead services. CRM tests stay green; the folder is ready for feature work.
- [x] PHP: split `lib/taskDigest.php`, `lib/digest.php`, `lib/supabase.php`, `send_custom_report.php`. Edge function: split `assistantTools.ts`, `index.ts`, `gemini.ts`.
- [ ] Remove dead service functions from complexity item 12 — **waiting on owner approval** (see TASKS).
- [x] D3: `max-lines` → `error`. Files over 120 = 0. No `any`. No Supabase outside services.
- [x] Delete `scripts/refactor/` (refactor-only helpers).
- [x] Full docs pass; [TASKS.md](../engineering/TASKS.md) moves on to CRM work.

## Files over 120 lines

None. ESLint fails the lint run if a file passes 120 lines.
