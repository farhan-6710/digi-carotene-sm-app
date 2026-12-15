# Playbook

Recipes for splitting and reusing code. Use them for all new work so the codebase stays consistent. Rules: [RULES.md](./RULES.md).

If a file does not fit a recipe, stop and ask. Do not invent a new pattern.

**Reference features:** `src/features/sm-projects` (with `dev-projects` / `other-projects` sharing dialogs and seats) and `src/features/tasks-management` (team + client portals, chat, subtasks).

## 0. The check loop (after every file or small group)

```bash
bunx tsc -p tsconfig.app.json --noEmit          # must print nothing
bunx eslint <changed files>                      # must print nothing
bun test                                         # when a util or its test changed
```

Before you finish:

```bash
bun run lint && bun test && bun run build        # 0 problems, all pass
```


## 1. Ground rules for every split

- **Behaviour must not change.** Same markup, same class names, same text, same order of effects. Move code; do not rewrite it.
- **No barrel files** (`index.ts`). Update every importer to the new path.
- **No types in `.tsx`.** Props → `types/components.ts` (or a group file, see §3). Domain → `types/types.ts`.
- **No inline `import("…")` types.** Use a top-level `import type`.
- **Remove only what is unused.** Check with `grep -rn "<name>" src` before deleting anything.
- Keep existing comments with the code they describe.

## 2. Route table (done: `src/app/routes/`)

Large router → one file per portal.

- `app/router.tsx` only combines tables: `createBrowserRouter([...publicRoutes, teamRoutes, clientRoutes, notFound])`.
- `app/routes/<portal>Routes.tsx` exports a `RouteObject` or `RouteObject[]`.
- Lazy pages: `lazyRoutePage(() => import("@/features/x/pages/XPage"), "XPage")`. **Use a literal path.** Template strings break the `@/` alias.
- Routes shared by two portals live in one table (`growthChildRoutes`), and each portal spreads it and adds its own routes.
- Keep the route order. React Router matches the first route that fits.

## 3. Types split

A types file over 120 lines → one file per component group.

1. Group the types by the component that uses them (for example `directory.ts`, `shell.ts`, `selectControls.ts`, `assignmentRuleComponents.ts`).
2. Move each block with its doc comment. Copy only the imports that the block uses.
3. Repoint every `import type { X } from "<old>"` to the new file. Find them with `grep -rn "<old path>" src`.
4. Run `tsc`. Unused-import errors show the leftovers.

## 4. Component split

Order: types → styles → logic → subcomponents.

| Piece | Goes to | Example |
|-------|---------|---------|
| Prop types | `types/` group file | `ShellNavLinkProps` → `shared/types/shell.ts` |
| Class-name builders | `utils/<x>Styles.ts` | `navLinkClass` → `shared/utils/shellNavStyles.ts` |
| State, effects, handlers | `hooks/use<Component>.ts` | `useComboBox`, `useMultiSelect`, `useAccountPasswordForm` |
| Pure logic (filter, group, validate) | `utils/<x>Utils.ts` + test | `filterComboBoxOptions`, `flattenShellNav` |
| A block of JSX with its own job | `components/<Parent><Part>.tsx` | `DirectoryTableHeader`, `AuthFormCard`, `AssignmentRuleMemberFields` |
| Magic numbers | `constants/` | `MULTI_SELECT_PREVIEW_LIMIT`, `DIRECTORY_TABLE_MIN_CONTENT_WIDTH_PX` |
| Copy keyed by a mode | `constants/` map | `AUTH_PAGE_COPY[view]` instead of nested ternaries |

- The hook returns one object. The component reads `select.open` or `form.isBusy`, so the props stay small.
- If two components repeat the same flow, extract it once: a hook for the state and a component for the UI. Example: `useSignOutConfirm` + `SignOutConfirmationModal`.
- Subcomponents get explicit props. They do not reach into the parent's hook.

## 5. Hook split

A hook over 120 lines → split by concern. The main hook composes the parts.

- Example: `useDateFiltersTwo` (filter state) + `useDateFiltersTwoPicker` (custom-range popover).
- The sub-hook returns a memoised props slice (`pickerProps`) plus any action the parent needs (`resetPicker`).
- Merge identical callbacks (two "clear" handlers with the same body → one).
- Keep the `useMemo` and `useCallback` dependency lists complete. ESLint `react-hooks/exhaustive-deps` must stay quiet.

## 6. Provider split

- The context, its value type and the `use<X>()` hook go in `providers/<x>Context.ts`. The provider component goes in `providers/<X>Provider.tsx`.
- Examples: `authContext.ts`, `pageTransitionContext.ts`, `themeContext.ts`.
- Session or loading state → `hooks/use<X>Session.ts`. The provider only builds the memoised value (`AuthProvider` + `useAuthSession`).
- A second component exported from a provider file moves to `components/` (`PageTransitionMain`).
- This also removes the `react-refresh/only-export-components` disable comments.

## 7. Service split

Services live in `src/services/<domain>/` (one level, no sub-folders, no `index.ts`). Shared: `supabaseClient.ts`, `db.ts`, `db/` at the top.

A service file over 120 lines → sibling files in the **same domain folder**, named `<domain><Part>Service.ts`. Import the file directly: `@/services/auth/authPasswordService`.

- Examples: `authService` (sign in/out, session) + `authSessionService` (OAuth popup session) + `authPasswordService` (password, invite); `shareService` (fetch) + `shareLinkService` (copy link).
- Private helpers move with the only functions that use them (`authRedirectUrl`).
- Supabase calls found outside `services/` move into a service. The caller gets a plain result (`fetchSessionCheck()` returns `{ hasSession, error }`; `onSignedIn(cb)` returns an unsubscribe function).
- Do not change queries, filters or select strings.
- Placement rule: a service goes in the folder of the domain that **owns its table** (the `services/db/` map it uses) or, for UI-only data, the feature that renders it. Examples: `auditLogService` → `crm/` (`AUDIT_LOG` is in `crmTables`); `taskCommentsService` → `tasks/` (task chat UI is in `tasks-management`).
- A new service goes in the folder of its domain. If no folder fits, ask the owner before adding one.

## 8. Per-domain DB map (done: `src/services/db/`)

- `services/db.ts` = `{ ...CORE_TABLES, ...CRM_TABLES, ...GROWTH_TABLES } as const`.
- Long select strings live in `services/db/<x>Selects.ts`.
- Call sites stay `DB.X.TABLE` and `DB.X.SELECT`. To check, compare the old and new `DB` objects with a quick bun script (`JSON.stringify` equal).

## 9. Constants and data split

- Mock or fixture data moves next to the only feature that uses it (`features/<f>/constants/`).
- Generators go to `utils/`, and static config goes to `constants/`.
- Delete fixtures and exports with no importers. Check first with grep.
- If the output must not change, compare old and new output with a bun script before deleting the old file.

## 10. Testing pure utils

- Test new pure utils with `bun:test`, next to the util: `<x>Utils.test.ts`.
- Use the AAA layout and descriptive test names. Cover the main case, the empty case and one edge case.
- Tests are excluded from `tsconfig.app.json`. Use real typed values, not `as` casts.
- Examples: `comboBoxUtils.test.ts`, `accountPasswordUtils.test.ts`, `authPageUtils.test.ts`, `shellNavSearchUtils.test.ts`.

## 11. Moving a file

```bash
git mv src/shared/ui/ComboBox.tsx src/shared/components/ComboBox.tsx
grep -rln '@/shared/ui/ComboBox"' src | xargs sed -i '' 's|@/shared/ui/ComboBox"|@/shared/components/ComboBox"|g'
```

Then run `tsc`. Use `git mv` so the history follows the file.

## 12. When to stop and ask the owner

- The split would change behaviour, markup, data, auth, RLS or an integration.
- A file looks unused but is referenced outside `src/` (docs, edge function).
- A recipe does not fit, or a file is still over 120 lines after every recipe was applied.

## 13. De-duplicate near-copies

When two or three features share the same dialog/table shape (SM / dev / other projects):

1. Extract only **identical** pieces: shared fields component, shared status filter, shared team-seat service helpers.
2. Keep kind-specific loaders and labels in each feature. Do **not** invent a generic "any project" abstraction.
3. Example: `SimpleProjectDialog`, `useProjectDialogState`, `ProjectDirectoryTable`, `useBulkSelectColumns`, seat helpers under `services/projects/`.

## 14. `useFormDialogState`

Shared open / edit / save / delete dialog state: `src/shared/hooks/useFormDialogState.ts`.

- Holds `isOpen`, `editingId`, `values`, `isSaving`, `openAdd`, `openEdit`, `handleOpenChange`, `runSave(run → message)`, `runRemove(run(id) → message)`.
- Toast order: success toast → `reload()` → close. On error: `setError` then error toast.
- Feature hooks own domain validation and API calls; they call `runSave` / `runRemove` with a message string.
- Validate **before** `runSave` so a bad form never flashes the saving spinner (noted in [MEMORY.md](./MEMORY.md)).
- Examples: `useTaskDialog`, `useSubtaskDialog`, `useClientDialog`, `usePostDialog`. Project dialogs compose it through `useProjectDialogState`.

## 15. `useDialogConfirm`

Delete/confirm nested inside a parent dialog: `src/shared/hooks/useDialogConfirm.ts`.

- Pass the parent `open` flag. When the parent closes, the confirm state resets.
- Wire `ConfirmationModal` with `isConfirmOpen` / `setIsConfirmOpen`.
- Examples: `TaskDialog`, `SubtaskDialog`, `ProjectDialog`, `SimpleProjectDialog`.

## 16. `useBulkSelectColumns`

Directory tables with optional bulk delete: `src/shared/hooks/useBulkSelectColumns.tsx`.

- Pass base columns + `{ enabled, allVisibleSelected, onToggleAllVisible, ariaLabel, disabled }`.
- When bulk is off, returns the base columns unchanged.
- Pair with `useDirectoryBulkSelection` + `useDirectoryBulkDelete` + `DirectoryBulkDeleteBar`.
- Examples: `ProjectDirectoryTable`, `TasksTable`.

## 17. Pure column builders for services

Map domain inputs → DB column objects in `services/<domain>/` pure helpers (no Supabase client).

- One function, one job; throw clear errors for invalid XOR ids / empty assignees.
- Add `bun:test` next to the file when there is branching.
- Example: `services/tasks/taskColumns.ts` (`resolveTaskProjectIds`, `toTaskUpdateColumns`, `buildAssigneeRows`).

## 18. Typed query helper (`applyMetricDateRange`)

- Type: `DateFilterQuery` in `features/growth-and-analytics/types/dateFilterQuery.ts`.
- Helper: `services/growth/applyMetricDateRange.ts` — call directly with the column name (`"metric_date"` or `"date"`).
- Do **not** wrap it in a local `applyDateRange` with `Parameters<typeof …>`.
- Past posts that need datetime bounds keep their own helper (behaviour unchanged).

## 19. Stable callbacks (`exhaustive-deps`)

- Prefer fixing deps (include the value, or move a constant out of the effect) over disabling the rule.
- When a listener or subscription must stay stable, extract a ref/`useEffectEvent`-style pattern already used in the file — do not invent a new one.

## 20. Brand manifest rule

- Brand **copy** (name, SEO, contact, portal feature labels, assistant name) lives in root `brandManifest.json` and is read via `BRAND` (`src/shared/constants/brand.ts`).
- **Do not** put routes, storage keys, or security email domains on the manifest. Routes use `TEAM_PORTAL_BASE_PATH` / `CLIENT_PORTAL_BASE_PATH` in `shared/constants/routes.ts`. `routeBase` in the manifest is documentation only.
- Vite `transformIndexHtml` HTML-escapes SEO strings and throws if title/description are empty.

## 21. Feature-done checklist

A feature is done when:

- [ ] Every file in the feature is ≤ 120 lines (`bun run lint` passes).
- [ ] Types in `types/`, constants in `constants/`, data calls only in `services/`.
- [ ] No `any`; no Supabase imports outside `services/`.
- [ ] Dialogs use `useFormDialogState` / `useDialogConfirm` where they fit; tables use `useBulkSelectColumns` when bulk select exists.
- [ ] Pure utils with branching have a small `bun:test`.
- [ ] `tsc`, lint (0 new errors), tests, and build pass.
- [ ] Docs: TASKS / MEMORY updated; owner smoke list for the touched flows.

## 22. Shared pieces — use these, do not write your own

Search `src/shared/` before writing a hook or component.

| Need | Use |
|------|-----|
| Add / edit / delete dialog state | `shared/hooks/useFormDialogState` (`runSave`, `runRemove(task, rethrow?)`; a task returns a string or `{ type, message }`) |
| One async action with busy flag, error banner and toast | `shared/hooks/useAsyncAction` (`run` resolves `true` on success) |
| Filter / tab / sort kept in the URL | `shared/hooks/useUrlParam` |
| Reload on app-wide "updated" events | `shared/hooks/useWindowEvents` (pass a constant array and a stable callback) |
| Load data | `shared/hooks/useFetch` |
| "← Back to …" link | `shared/components/BackLinkButton` |
| List of records (count badge, view tools, own pager, mobile cards) | `shared/components/DirectoryTable` (see [DESIGN.md](./DESIGN.md)) |
| Headline numbers | `shared/components/StatsCards` |
| Section or detail tabs | `shared/components/UnderlineTabs` |
| Placeholder row count that fills the screen | `shared/utils/skeletonRowCount` |
| Segmented switch (view mode, period, small tabs) | `shared/components/SegmentedControl` |
| Detail card header with actions | `shared/components/ProfileCardHeader` |
| CRM tab body with header actions | `crm/components/CrmSection` |
| Label / value row in a detail card | `shared/components/DetailRow` |
| Pencil button in a clickable table row | `shared/components/DirectoryRowEditButton` |
| Empty table cell | `shared/components/EmptyDash` |
| Link typed without `https://` | `shared/utils/externalUrl` |
| Show an action result toast | `showActionToast` in `shared/utils/showToast` |
| Success / error value from a parser | `Result<T>` in `shared/types/result` |
| Chat draft / send / edit / delete | `features/chat/hooks/useChatThread` (give it `create`, `update`, `remove`; spread `threadProps` into `TaskChat`) |
| Task assignee text, priority / status badge | `formatAssigneeLabel`, `TaskPriorityBadge`, `TaskStatusBadge` in `tasks-management` |
| Quick add a task from a phrase | `tasks-management/utils/quickAddParser` (`parseQuickAdd`), `quickAddMentions`, `quickAddInput`; `QuickAdd` is mounted in `TeamLayout` |
| Run a task lifecycle action (asks for reason or reviewer) on any task | `tasks-management/hooks/useTransitionFlow` (`useTaskActions` = one task, `useBoardMove` = by drag) |
| Column name above a table cell on mobile | `shared/components/MobileColumnLabel` |
| Supabase relation (object or array) | `shared/utils/pickRelation` |
| Error message or fallback text | `shared/utils/errorMessage` |
| Growth: cancellable backfill progress modal | `growth-and-analytics/hooks/shared/useBackfillModal` (+ `percentFromProgress`, `isAbortError` in `utils/shared/backfillProgress`) |
| Growth: "Refetch data" button | `components/shared/GrowthRefetchButton` |
| Growth: page header account picker, refetch, date filter (one row) | `components/shared/GrowthPageFilterActions`; organic page flags in `hooks/shared/useOrganicPageState` |
| Growth: detail page Prev / Next, header, not-found | `components/detail/GrowthDetailPager`, `GrowthDetailHeaderActions`, `GrowthDetailNotFound` |
| Growth: detail card stat cell / detail row | `components/detail/GrowthDetailStat`, `GrowthDetailRow` |
| Growth: age / gender / placement table mode | `utils/campaigns/breakdownTableMode` + `components/tables/DemographicLeadingCells` |
| Growth: label + control in learning drawers | `components/learning/LearningFormField` |
| Growth: neighbours by spend (prev / next) | `services/growth/spendNeighbors` |
| Growth: save backfilled ad rows | `services/growth/adBackfillSaveService` |

## 23. Plan, then save (multi-step writes)

When a save has checks and branches, split it:

1. A pure planner in `utils/` returns `Result<Step[]>` and is tested.
2. A small service in `services/<domain>/` runs the steps.
3. The hook validates, calls both inside `runSave` / `run`, and returns the toast.

Example: `planPostSaves` → `runPostSaveSteps` → `usePostDialog`, `useAddPostsPage`.

## 24. Traps already hit (do not repeat)

- **Verify the test result line.** Run `bun test 2>&1 | grep -E "pass|fail"`. `tail -1` hides failures.
- **Preserve odd behaviour while restructuring.** Report suspected bugs in TASKS.md and fix them as their own change, not inside a structural move (example: "Needs attention" priority order, fixed separately on 2026-12-08).
- **Name collisions when inlining.** Several pages had a local `BackButton`; a bulk replace pointed one to the wrong route. Diff targets after any scripted edit.
- **Scripted type moves** can break generics and relative imports. Run `tsc` right after.
- **Relative imports.** Growth used `../../types/types`; a grep for `@/…` paths misses them. All of `src` now uses `@/` (except shadcn `shared/ui` and `brand.ts` → `brandManifest.json`).
- **Doc comment above the imports** hides the import block from simple scripts. Check the new files' imports after a scripted split.
- **Recharts children** must stay direct children of the chart. Return a keyed array from a render function instead of wrapping them in a component.
- **`cn`** comes from the `cn` package (clsx + tailwind-merge): a later class overrides a conflicting earlier one, so pass overrides last.

## 25. The edge function

- Edge function (`supabase/functions/assistant/`): keep Deno-only code (`Deno.serve`, `Deno.env`, `jsr:` imports) in `index.ts` and `gemini.ts`. Put pure logic in files with no Deno APIs (`request.ts`, `geminiStream.ts`) and test them with `bun test`.
