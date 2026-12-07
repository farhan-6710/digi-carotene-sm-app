# Hand-off prompt (paste into Cursor)

You are continuing a refactor of `digi-carotene-sm-app` (React 19, Vite, TypeScript, Supabase, bun). A previous agent did the earlier work. Read this whole prompt first, then the docs it names, before you change anything.

## 1. What we planned

A simplicity-first refactor in 5 phases. Full plan: `docs/REFACTOR_PLAN.md`. Rules: `docs/RULES.md`, `AGENTS.md`. Recipes: `docs/PLAYBOOK.md`. Current status: `docs/TASKS.md`. Decisions log: `docs/MEMORY.md`. Architecture: `docs/ARCHITECTURE.md`.

Hard rules:
- Preserve all behaviour. Add no features. Same markup, class names, text, toast order, error messages and query strings. Move code; do not rewrite it.
- Use no `any`. Keep every source file at or under 120 lines. Lint warns on `max-lines`.
- Use no barrel `index.ts` files. Use `@/` imports only, not relative imports.
- Put types in `types/`, constants in `constants/`, Supabase calls only in `src/services/<domain>/`, and pure logic in `utils/` with a `*.test.ts` next to it (bun:test, AAA layout, real typed values).
- Make no DB, RLS or migration changes, and no auth or security changes, without the owner's approval.
- Ask the owner before any change in behaviour or data.
- Commit nothing. The owner commits to `main`. Never stash, reset or switch branches.
- Never open, print or commit `.env*` or `scripts/php/config.php`. They hold real secrets.
- D7 feature renames are done: `projects-management` → `sm-projects`, `development-projects` → `dev-projects`, `team-portal` → `team-dashboard`. Use the new names.

After every file or small group of files, run these checks:
```
bunx tsc -p tsconfig.app.json --noEmit
bunx eslint <changed files>
bun test
```
At the end of each step, run `bun run lint && bun test && bun run build`, then count the oversized files with `bun run lint 2>&1 | grep -c max-lines`. The count must go down.

## 2. Where we stand (2026-12-07)

- **Phase 1:** done.
- **Phase 2:** partly done. The current numbers are 172 oversized files, 72 tests, and 0 lint errors. Done so far:
  - **Services.** Every service is in `src/services/<domain>/`. A service goes in the domain that owns its table (PLAYBOOK §7).
  - **SM, dev and other projects (D8).** These are de-duplicated: the `services/db/projectTables.ts` config, `projectSeatsService`, `projectTeamMembersService.seatActions`, `projectDeleteService`, `SimpleProjectDialog`, `useProjectDialogState`, `ProjectDirectoryTable`, `ProjectBackButton` and `ClientProjectsGroup`. All project feature files are at or under 120 lines.
  - **Shared hooks.** `shared/hooks/useDialogConfirm.ts` and `shared/hooks/useBulkSelectColumns.tsx` are in place. `useBulkSelectColumns` is used in `ProjectPostsTable`. Use it in the other tables that build a "bulk" column inline.
  - **Task services.** They are split:
    - `tasksService` (reads)
    - `taskMutationsService` (create, update, delete)
    - `taskLinksService` (tags, assignees)
    - `taskNotifyService`
    - `taskProjectIdsService`
    - `taskColumns` and `subtaskColumns` (pure, tested)
    - `subtasksService`
  - **Task types.** They are split into:
    - `types.ts`
    - `taskInputs.ts`
    - `taskRows.ts`
    - `components.ts`
    - `taskDialog.ts`
    - `taskChat.ts`
    - `taskFilters.ts`
    - `taskChatParts.ts`
  - **Task utils.** They are split and tested:
    - `taskDb` and `subtaskDb`, with the shared helpers in `taskRowUtils`
    - `taskAccessUtils` and `subtaskAccessUtils`
    - `taskChatMentionUtils`
    - `taskChatParticipantsUtils`
    - `taskChatMessagePartsUtils`

## 3. What is left, in order

### Step A — brand manifest (new, owner request; do this first)

1. Create `brandManifest.json` in the repo root. This file is the single source of truth for brand details. Use this shape:
   - `name`, `tagline`, `description`, `shortDescription`, `positioning`
   - `assistant.name`
   - `siteUrl`
   - `logo` (favicon light/dark, appleTouch)
   - `seo` (title, description, locale, themeColor, image {url, width, height, type, alt})
   - `portals` (team portal and client portal: id, key, name, label, subtitle, description, routeBase, features[{name, description}])
2. Fill every value with **Digi Carotene's current values, taken from the code**. Do not use another product's values. Sources:
   - `index.html`
   - `src/features/public/constants/` (`agency.ts`, `hero.ts`, `about.ts`, `contact.ts`, `portals.ts`, `services.ts`)
   - `src/features/auth/constants/authPageCopy.ts`
   - `src/features/chat/constants/chatConfig.ts`
   - settings constants
   - the Growth assistant name
   - real route bases from `src/app/routes/`
   If a value does not exist in the code, ask the owner. Do not invent it.
3. Add one typed accessor, `src/shared/constants/brand.ts`:
   - It imports `../../../brandManifest.json` through an `@/`-friendly path. Set `resolveJsonModule` if needed.
   - It exports a `BRAND` constant.
   - Put the type in `src/shared/types/brand.ts`.
4. Replace every hard-coded brand string in `src/` with `BRAND.*`. Find them with `grep -rli "digi carotene" src index.html` (about 30 files). Storage keys that contain the brand name are an exception: **do not change localStorage/sessionStorage key strings**. Changing them would log users out or lose their saved preferences. Read the key's prefix from the manifest only if the resulting value is byte-identical.
5. For `index.html`, inject the title, meta, theme-color and OG tags from the manifest. Use a small Vite `transformIndexHtml` plugin in `vite.config.ts`. The rendered HTML must stay identical.
6. Outside `src/` (`supabase/functions/assistant/*`, `scripts/php/*.php`, migrations): make no changes. List them in `docs/TASKS.md` as "brand strings not yet on the manifest", and ask the owner. Never touch `scripts/php/config.php`.
7. Document the manifest in `docs/ARCHITECTURE.md`, and add a line to `docs/MEMORY.md`.

### Step B — finish Phase 2 `tasks-management`

1. **`components/TaskChat.tsx` (436 lines).** `hooks/useTaskChatMentions.ts` and `types/taskChatParts.ts` are already written but not wired in yet. Wire the hook into `TaskChat`. Then extract these components:
   - `TaskChatHeader`
   - `TaskChatMessageList`
   - `TaskChatMentionPicker`
   - `TaskChatComposer`

   Keep the `ConfirmationModal` where it is. Keep the scroll-to-bottom and focus-on-edit effects. Keep the keyboard behaviour exact: the picker keys come first, then Escape cancels the edit, then Enter without Shift sends.
2. **Remaining oversized files in `src/features/tasks-management`.** List them with `find src/features/tasks-management -name '*.ts*' | xargs wc -l | sort -rn`. They are:
   - `TaskDialog` (292)
   - `SubtaskDialog` (253)
   - `useTaskDialog` (229)
   - `TaskMemberSelects` (227)
   - `useSubtaskDialog` (226)
   - `ProjectTasksSection` (177)
   - `TasksManagementPage` (176)
   - `TasksTable` (176; use `useBulkSelectColumns`)
   - `TaskDetailPage` (169)
   - `useTaskChat` (162)
   - `TaskProjectSelect` (152)
   - `useTaskTabFilter` (133)
   - `TaskChatMessage` (133)
   - `TasksTableRow` (126)
   - `TaskDetailSummary` (121)

   For the dialogs, follow the project-dialog pattern (`useProjectDialogState`, `useDialogConfirm`). Keep the ConfirmationModal outside the `Dialog`.
3. **Typed query builders.** Replace the 5 `query: any` parameters in the Growth metric services (`adsetMetrics`, `pastPostsMetrics`, `adCampaignMetrics`, `instagramDailyFollowers`, `adMetrics`) with typed Supabase query builders. Find them with `grep -rn "query: any" src`.
4. **Hook dependency warnings.** Fix the 3 `react-hooks/exhaustive-deps` warnings (`useManageAccounts` ×2, `AssistantLauncher`) with stable callbacks. Do not change behaviour.
5. **PLAYBOOK v2.** Add recipes for:
   - de-duplicating near-copies (`ProjectTables` config, `seatActions`)
   - the shared dialog state/shell pattern
   - `useDialogConfirm`
   - `useBulkSelectColumns`
   - typed query builders
   - stable callbacks
   - pure column builders for services (`taskColumns`)

   Also add a "feature done" checklist, and link to `sm-projects` and `tasks-management` as the reference features.
6. **Docs.** Tick the Phase 2 boxes in `REFACTOR_PLAN.md`, add a Progress row, and update `TASKS.md`, `MEMORY.md` and `ARCHITECTURE.md`. Then stop and report to the owner. The owner reviews and commits before Phase 3.

### Step C — Phases 3 to 5

Follow `docs/REFACTOR_PLAN.md` exactly, one feature per step, using the PLAYBOOK recipes. If a file does not fit a recipe, stop and ask.

## 4. Context to keep in mind

- **Project kinds.** There are three: SM (`sm_projects` + `sm_project_team_members`), dev and other. They share one seat model, the `ProjectTables` config. `features/sm-projects` hosts the pieces that dev and other projects share.
- **Supabase client.** It is untyped, so `.from(<string from config>)` works. Table names come from `DB.X.TABLE` and `DB.X.SELECT` in `src/services/db/`. Never inline a table name.
- **Data loading.** Query hooks load data through `shared/hooks/useFetch`.
- **Toasts.** Show a toast with `showToast(type, message)` for every create, update and delete.
- **Confirmation.** Destructive actions go through `ConfirmationModal`.
- **Motion.** Motion values live only in `shared/constants/pageMotion.ts`.
- **Helper script.** `scripts/refactor/fix-inline-imports.py` turns inline `import("…")` types into top-level imports. Delete it in Phase 5.
- **Not verified in a browser.** Nobody has smoke-tested the app yet. Before Phase 2 is signed off, ask the owner to test these flows:
  - SM, dev and other projects: create, edit and delete; socials-only edit; bulk delete
  - Tasks: create and edit
  - Task chat: mentions, edit and delete
  - Subtasks
  - Client-portal task pages
- **Earlier refused writes.** The earlier agent was not permitted to write `CLAUDE.md`, rewrite `AGENTS.md`, or write `.claude/launch.json`. Leave those to the owner.
