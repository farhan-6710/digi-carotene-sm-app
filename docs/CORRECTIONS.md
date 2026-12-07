# Corrections after the Cursor pass (review 2026-12-07)

These are findings from reviewing the Step A and Step B work. Apply them in order, then run `bunx tsc -p tsconfig.app.json --noEmit`, `bun run lint`, `bun test` and `bun run build`. The same rules as [HANDOFF.md](./HANDOFF.md) apply: change no behaviour, use no `any`, keep files at 120 lines or fewer, commit nothing.

Verified OK, no change needed:
- **Checks.** tsc, lint, tests and the build all pass. The lint run shows 0 errors and 168 `max-lines` warnings.
- **Built HTML.** The built `index.html` title and description are identical to before.
- **Hook dependency fixes.** The `exhaustive-deps` fixes (`useManageAccounts`, `AssistantLauncher`) are correct.
- **Task chat split.** The `TaskChat` split keeps the keyboard order and the confirmation modal.

## 1. Brand manifest: make it the only source

1. **Remove the `agencyMeta` alias.** `src/features/public/constants/agency.ts` now only re-exports `BRAND` values, which makes it a second source. Delete `agencyMeta` and use `BRAND.*` in its 5 importers. Keep `agencyStats`.
2. **Move company contact details into the manifest.** `src/shared/constants/companyContact.ts` holds brand details: phone, WhatsApp, email, address, hours and domain. Add a `contact` block to `brandManifest.json` and its type. Then make `companyContact` read from `BRAND.contact`, or replace it with `BRAND.contact` at its 17 call sites. `domain` duplicates `siteUrl`, so derive it from `siteUrl` or drop it.
3. **Finish the assistant name.** "Pulse" is still hard-coded in user-visible text:
   - the `READY_TOAST` and `WAITING_TOAST` messages in `growth-and-analytics/assistant/hooks/useAssistant.ts`
   - "Ask Pulse" in `AssistantComposer.tsx`

   Use `BRAND.assistant.name` in both. Leave code comments as they are, except the `src/index.css:289` comment that mentions "DayFlow Flowy". That one is wrong for this product, so reword it.
4. **Routing must not read from the brand file.** Changing a brand value must never break routing. `team-portal-shell/constants/navigation.ts` uses `teamBasePath = BRAND.portals.team.routeBase`, but `teamRoutes.tsx`, `clientRoutes.tsx` and `auth/constants/routes.ts` hard-code `/team-portal` and `/client-portal`. Add one route constant per portal, for example `TEAM_PORTAL_BASE_PATH` and `CLIENT_PORTAL_BASE_PATH` in `src/shared/constants/routes.ts`. Use those constants in the routes, the navigation and the auth route checks. Keep `routeBase` in the manifest as documentation only. Nothing should read it for routing.
5. **Portal feature cards are coupled by index.** `public/constants/portals.ts` reads `features[0..2].name` and pairs each with an icon by position. If someone edits the manifest list, this breaks or crashes. Fix it with a constant icon list and a map:
   ```ts
   features: BRAND.portals.client.features.map((feature, index) => ({ icon: CLIENT_FEATURE_ICONS[index] ?? "Activity", label: feature.name }))
   ```
6. **Make the Vite brand plugin safe.** In `vite.config.ts`:
   - HTML-escape the values (`&`, `<`, `>`, `"`). A quote in the description would break the `content="…"` attribute.
   - Throw a clear error if `seo.title` or `seo.description` is empty. Otherwise the page ships with a literal `%BRAND_SEO_TITLE%`.
7. **Fix the image size types.** `seo.image.width` and `seo.image.height` are strings. Type them as `number | null` and use `null` in the JSON.
8. **Document the import exception.** `src/shared/constants/brand.ts` imports `../../../brandManifest.json`, which breaks the `@/`-only import rule. Keep this one import, and add a one-line comment saying why: the file lives in the repo root by owner decision. Also note it in `docs/ARCHITECTURE.md`.
9. **Do not touch company email domains without the owner.** `team-management/constants/adminSecurity.ts` hard-codes the company email domains. These are security rules, not brand copy. Leave them as they are, and list them in `TASKS.md` under "ask owner".

## 2. Tasks: follow the agreed patterns

1. **Use one type for the save payload.** `utils/taskDialogSaveUtils.ts` declares its own `TaskSavePayload`, which duplicates `CreateTaskInput` and puts a type in `utils/`. Return `CreateTaskInput` from `types/taskInputs.ts` instead, and delete `TaskSavePayload`.
2. **Replace the nested ternary for project ids.** `buildTaskSavePayload` picks the project id with a nested ternary. Add one helper next to `parseProjectKey` in `sm-projects/utils/projectKindUtils.ts`: `projectKeyToTaskProjectIds(key)`, returning `{ smProjectId, devProjectId, otherProjectId }` or `null`. Use it there and anywhere else that builds these ids.
3. **Use one result shape for validation.** `buildTaskSavePayload` returns `{ ok, payload | error }`, but `parseProjectCommittedCounts` returns `value | string`. Pick `{ ok: true; value } | { ok: false; error }`, put the type in `src/shared/types/result.ts`, and use it in both places.
4. **Move option types out of hook files.** These are declared inside the hooks: `UseTaskDialogOptions`, `UseSubtaskDialogOptions`, `UseTaskChatOptions`, and `Options` in `useTaskDialogMutations`. Move them to `types/taskDialog.ts` and `types/taskChatParts.ts`. Rename `Options` to `UseTaskDialogMutationsOptions`.
5. **Share one dialog-state hook.** `useTaskDialogMutations` takes 8 arguments, including state setters. That is a split made to hit the line limit, not a clear concern. `useTaskDialog` and `useSubtaskDialog` also repeat the same open, editing-id, values, saving, close and reset state.
   - Extract one shared hook, `src/shared/hooks/useFormDialogState.ts`. It holds the open state, `editingId`, `values`, `isSaving`, `openAdd(values)`, `openEdit(id, values)`, `handleOpenChange`, `runSave(run → message)` and `runRemove(run(id) → message)`.
   - Keep the toast order the same as today: success toast, then reload, then close. On error: `setError`, then an error toast.
   - Use the hook in `useTaskDialog` and `useSubtaskDialog`, then delete `useTaskDialogMutations`.
   - If it fits without changing behaviour, have `sm-projects/hooks/useProjectDialogState.ts` compose the same hook.
6. **Call the date-range helper directly.** Each of the 5 Growth metric services wraps `applyMetricDateRange` in a local `applyDateRange` with an awkward generic, `Parameters<typeof applyMetricDateRange>[0]`. Delete the wrappers and call `applyMetricDateRange(query, range, "metric_date")` directly. Use `"date"` for Instagram followers. `pastPostsMetricsService` already uses a direct generic. Make all 5 match. Also move the `DateFilterQuery` type to `src/features/growth-and-analytics/types/`.
7. **Add the missing tests.** Each needs the main case, the empty case and one edge case:
   - `buildTaskSavePayload`: missing ETA, no assignees, no project, and dependencies equal to assignees being filtered out
   - `subtaskDialogUtils` (`canSaveSubtaskDialog`)
   - `applyMetricDateRange`: test with a fake builder that records calls
   - `projectKeyToTaskProjectIds`
8. **Note one small behaviour change.** In the old flow, "Select a project." was raised after `setIsSaving(true)`. Now it is raised before. This is harmless: there is no spinner flash on a validation error. Keep the new order and note it in `MEMORY.md`.

## 3. Still left from Phase 2 (not done)

1. **Split the 12 `tasks-management` files still over 120 lines:**
   - `TaskMemberSelects`
   - `useSubtaskDialog` (after 2.5)
   - `ProjectTasksSection`
   - `TasksManagementPage`
   - `TasksTable` (use `useBulkSelectColumns`)
   - `TaskDetailPage`
   - `useTaskChat`
   - `TaskProjectSelect`
   - `useTaskTabFilter`
   - `TaskChatMessage`
   - `TasksTableRow`
   - `TaskDetailSummary`
2. **PLAYBOOK v2.** Add recipes for:
   - de-duplicating near-copies
   - `useFormDialogState`
   - `useDialogConfirm`
   - `useBulkSelectColumns`
   - pure column builders for services (`taskColumns`)
   - the typed query helper (`applyMetricDateRange`)
   - stable callbacks
   - the brand manifest rule: brand copy goes in `brandManifest.json`; routes, storage keys and security rules do not

   Also add a "feature done" checklist, and link to `sm-projects` and `tasks-management` as reference features.
3. **Phase 2 sign-off.** Tick the boxes in `REFACTOR_PLAN.md`, add a Progress row, update `TASKS.md` and `MEMORY.md`, then stop.
4. **Owner smoke test before Phase 3.** Ask the owner to try these flows in the browser:
   - SM, dev and other projects: create, edit and delete; socials-only edit; bulk delete
   - Tasks: create and edit, including the ETA, assignees and dependencies
   - Task chat: @ and / mentions, edit and delete
   - Subtasks, including the status-only edit
   - Client-portal tasks
   - The public home page, to check the brand text and portal cards

## Round 2 (re-review after the fixes, 2026-12-07)

Sections 1–3 are verified. tsc is clean, lint has 0 errors and 157 `max-lines` warnings, all 88 tests pass and the build works. "Pulse", `agencyMeta`, the route constants, the portal icon map, the escaped Vite plugin, `CreateTaskInput`, `Result<T>` and `useFormDialogState` are all correct. Four small items are left:

1. **Restore the error fallbacks.** `useFormDialogState` changed the fallback messages from "Failed to save task." / "Failed to save subtask." / "Failed to delete task." / "Failed to delete subtask." to a generic "Failed to save." / "Failed to delete.". Add `saveErrorMessage` and `deleteErrorMessage` options, and pass the old text from `useTaskDialog` and `useSubtaskDialog`.
2. **Move the new option types to `types/`.** The new hooks repeat the type-placement issue from 2.4:
   - `UseFormDialogStateOptions`: move to `src/shared/types/formDialog.ts`.
   - `Options` in `useTaskChatDelete.ts` and `useTaskChatSend.ts`: move to `types/taskChatParts.ts` and give each a full name.
   - `UseTaskPeopleOptionsInput` in `useTaskPeopleOptions.ts`: move to the matching `types/` file.
3. **Fix the last oversized task file.** `tasks-management/types/taskDialog.ts` is 128 lines, so the folder is not quiet for `max-lines` yet. Split it by group, following PLAYBOOK §3.
4. **Optional, only if behaviour stays identical.** `sm-projects/hooks/useProjectDialogState.ts` still has its own open/save/remove state, so there are now two dialog-state hooks. Make it compose `useFormDialogState`, keeping its toast order (save: toast → reload → close; remove: reload → close → toast). If the orders can't be kept, leave it and write the reason in `MEMORY.md`.
