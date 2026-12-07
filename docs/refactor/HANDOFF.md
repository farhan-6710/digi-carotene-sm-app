# Hand-off: continue the refactor (paste this whole file into a new session)

You are continuing a refactor of `digi-carotene-sm-app` (React 19, Vite, TypeScript, Supabase, bun). Read this, then [RULES.md](../engineering/RULES.md), [PLAYBOOK.md](./PLAYBOOK.md), [REFACTOR_PLAN.md](./REFACTOR_PLAN.md) and [TASKS.md](../engineering/TASKS.md) before changing anything.

## 1. The goal

Same app, same behaviour, simpler code. Every source file ≤ 120 lines, one structure, no duplicated logic, no `any`, docs that match the code.

## 2. Principles (in this order)

1. **Preserve behaviour.** Same markup, class names, text, toast wording and order, error messages, queries and routes. No new features. If you find a bug, report it; do not fix it silently.
2. **Simplicity first (KISS, YAGNI).** The fewest moving parts that work. No speculative options, no generic abstraction for one caller.
3. **Maintainable.** One function, one job. Readable beats short: never compress code to meet the line limit.
4. **Consistent.** Do the same job the same way everywhere. Search `src/shared/` and PLAYBOOK §22 before writing a hook or component. Do not create a second pattern.
5. **De-duplicate only real copies** (two or more callers today).
6. **Tested.** New pure logic with branching gets a `bun:test` next to it.

## 3. How to decide

| Situation | Do |
|-----------|----|
| A shared piece already does the job | Use it |
| Two files are near-copies | Merge only the identical part; keep the differences visible |
| The copies differ in behaviour (toast order, error text, query) | Keep the behaviour. Add one small option, or keep them separate and say why |
| A split needs many props or setters passed around | Wrong seam. Split by job instead |
| You are unsure whether behaviour changes | Compare with the old code (`git show HEAD:<path>`); if still unsure, ask |
| Something looks like a bug | Keep it, report it |
| A choice is a matter of taste | Follow what the repo already does |

## 4. Hard rules

- Types in `types/`, constants in `constants/`, data access only in `src/services/<domain>/`, pure logic in `utils/`. No types or constants inside `.tsx`.
- No `any`, no barrel `index.ts`, `@/` imports only, named exports.
- No DB, RLS, migration, auth or integration change without the owner's approval.
- Never open, print or commit `.env*` or `scripts/php/config.php`. The repo is **public**; unfixed security details go only in `*.private.md` files (gitignored).
- Commit or push only when the owner asks. **Pushing `main` deploys to the live site.** Never stash, reset or switch branches.
- If a recipe does not fit, stop and ask.

## 5. The loop (after every file group)

```bash
bunx tsc -p tsconfig.app.json --noEmit
bunx eslint <changed files>
bun test 2>&1 | grep -E "pass|fail"
```

After every feature: `bun run lint && bun run build`, and `bun run lint 2>&1 | grep -c max-lines` (must go down). Check the real result lines; do not assume.

## 6. Where we are (2026-12-07)

- 96 files over 120 lines (from 221). 185 tests pass, 0 lint errors, build passes.
- Done: Phases 1, 2 and 3. Brand manifest. Docs in subfolders.
- `main` holds everything up to the production content card split (commit `f04cfe6`, pushed). The rest of the production planner, Phase 3 (shoot bookings, analytics, reports), PLAYBOOK §22–24 and the docs move are **uncommitted** in the working tree. Ask the owner before committing.
- Only the public home and login pages were checked in a browser. Signed-in pages need the owner's smoke test (list in TASKS).

## 7. What is left

List the oversized files at any time with the command in PLAYBOOK §0.

### Phase 4 — Growth & analytics (about 75 files)

Order: `types/` → services → one sub-area at a time (`accounts`, `dashboard`, `content`, `campaigns`, `learning`, `reports`, `assistant`).

- Split `features/growth-and-analytics/types/types.ts` (698) and `types/components.ts` first (PLAYBOOK §3).
- Services: `metaService` (705), `growthAccountsService` (659), `campaignLearningService`, `adsetLearningService`, `googleAdBackfillService`, `adBackfillService`, metric services. These call **Meta and Google APIs**: move code unchanged, keep request order, paging, error handling and token handling.
- Look for near-copies and merge only identical parts: campaign / adset / ad (metrics services, detail pages, daily-metric tables, profile cards, learning pages and hooks); `useCampaignLearning` vs `useAdsetLearning`; the account dialogs.
- Large items: `SetBenchmarkDrawer` (627), `metaSyncMappers` (481), `googleCampaignTypeMatrix` (473, split by sub-domain, data unchanged).
- Dialogs: `useFormDialogState` / `useDialogConfirm` where toast and close order match. Selected-account providers: check `useUrlParam`.
- Add tests for metric and parsing utils **before** splitting them.
- Update `docs/engineering/growth-integrations.md` code map.

### Phase 5 — Client portal, CRM, final sweep (about 20 files + PHP)

- `client-portal`: `ClientPortalProvider` (context in `*Context.ts`); pages reuse shared feature components.
- `crm`: `types/types.ts` (600) and `types/components.ts` (509) first, then pages, dialogs, `leadActivitiesService`, `leadsService`. Keep the CRM tests green.
- PHP: `lib/taskDigest.php`, `lib/digest.php`, `lib/supabase.php`, `send_custom_report.php`. Edge function: `assistantTools.ts`, `index.ts`, `gemini.ts`. You cannot run these here: move code only, and say so.
- `max-lines` → `error` (D3). Zero oversized files, zero `any`, no Supabase outside services, no inline `import()` types.
- Remove dead service functions only if the owner approves.
- Delete `scripts/refactor/`. Final docs pass.

## 8. Reference features (copy these)

- Dialog with save and delete: `useClientDialog`, `useTeamMemberDialog`, `usePostDialog`
- Detail page = page hook + layout: `useProjectDetailPage`, `useProductionPlanDetailPage`
- Large component split: `ProductionPlanContentCard` (`useContentCard` + small parts)
- Service split (reads, mutations, mappers): `services/posts/`, `services/tasks/`, `services/production/`
- Planner then runner: `planPostSaves` + `runPostSaveSteps`

## 9. When you finish a phase

Tick the plan, add a Progress row, update TASKS and MEMORY, list what was not verified, then stop for the owner.
