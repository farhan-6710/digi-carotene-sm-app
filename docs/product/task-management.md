# Task Management

Rebuild of team tasks into a task manager that people plan their day from. Spec: [`specs/Digi Carotene Task Management - Developer Requirements v1.pdf`](./specs/Digi%20Carotene%20Task%20Management%20-%20Developer%20Requirements%20v1.pdf) (Sai, 14 Dec 2026). Today's behaviour: [PRD.md → Tasks](./PRD.md#tasks).

The PDF says **what** to build. This file says **how** to build it in this codebase, and in what order. Where the two differ, this file wins, because the PDF was written without our schema and rules. Every difference is listed under [Decisions](#decisions).

## How to use this file

- Work **one phase at a time**, in order. Each phase ends in a working app, because a push to `main` deploys the live site.
- Before a phase: read its section, [RULES.md](../engineering/RULES.md), [PLAYBOOK.md §22](../engineering/PLAYBOOK.md#22-shared-pieces--use-these-do-not-write-your-own) and [DESIGN.md](../engineering/DESIGN.md). Copy the existing pattern named in the phase.
- A phase may start only when every decision it lists is **Agreed** in the table below.
- Stop after each phase for owner review. Do not start the next one unasked.
- Do not change anything outside the phase's scope. Suspected bugs go in [TASKS.md](../engineering/TASKS.md).

### Every phase ends with

1. `bun run lint` (0 problems), `bunx tsc -p tsconfig.app.json --noEmit`, `bun test 2>&1 | grep -E "pass|fail"`, `bun run build` all pass.
2. Pure utils with branching have a `*.test.ts` (parsers, date sections, transition rules, filters).
3. New SQL is a new file in `supabase/migrations/` (next number), approved by the owner before it is applied. Never edit an applied migration.
4. Docs updated: this file (mark the phase done), [TASKS.md](../engineering/TASKS.md), [PRD.md](./PRD.md) when behaviour changed, [MEMORY.md](../engineering/MEMORY.md) for new decisions or gotchas.
5. An owner smoke list for the touched screens (desktop and 375 px).

## Current state (verified 2026-12-14)

| Area | Today |
|------|-------|
| Routes | Team: `/team-portal/tasks-management`, `/:taskId`, `/:taskId/subtasks/:subtaskId`. Client: the same three under `/client-portal/` |
| Code | `src/features/tasks-management/`, `src/services/tasks/`, selects in `src/services/db/taskSelects.ts`, tables in `services/db/coreTables.ts` (`TASKS`, `TASK_TAGS`, `TASK_ASSIGNEES`, `TASK_COMMENTS`, `SUBTASKS`, `SUBTASK_ASSIGNEES`) |
| Project link | One of `sm_project_id` / `dev_project_id` / `other_project_id`; check constraint `tasks_project_xor` requires exactly one |
| Status / priority | `pending`, `in_progress`, `completed` / `low`, `medium`, `high` |
| Due | `eta_date` (date) + `eta_time` (time), both required, entered in IST |
| Assignees | `task_assignees` rows: a team member **or a client**. Legacy `assigned_to_team_member_id` and `client_id` columns still on `tasks` |
| "Dependencies" | **People**, not tasks: teammates in `task_tags`, a client in `dependency_client_id`. An assignee cannot also be a dependency |
| Subtasks | Own table `subtasks` (+ `subtask_assignees`); same status / priority / ETA fields |
| Chat | `task_comments` (was `task_messages`) with `@` and `/` mentions; live updates via Supabase Realtime, unread counts on rows |
| Description | Plain text |
| Client access | Migration 070: a client sees **every** task on their SM / Dev projects (`client_can_access_task`) |
| Notifications | `notifications` table (`recipient_team_member_id`, `notification_type`, `status` unread/read). Types include `task`, `task_digest` |
| Roles | Team roles enforced in the UI only (accepted for V1, [TASKS.md](../engineering/TASKS.md)) |
| Jobs / email | None. PHP crons removed ([php-features.md](../engineering/php-features.md)) |
| Project membership | `sm_project_team_members`, `dev_project_team_members`, `other_project_team_members`; project manager = `manager_id` on each project table |

## Decisions

Closed on 2026-12-14: the owner delegated all of them, choosing the simplest option that fits our patterns. **Answer** is what gets built. Items marked *(Sai)* change what people see, so tell Sai; to change one, edit it here before its phase starts.

### From the PDF

| ID | Question | Answer | Status |
|----|----------|------|--------|
| D1 | Key prefix: `DC-` for all, or per client? | `DC-` for all. Per-client keys break when a task moves project | Agreed |
| D2 | Default reviewer per task type | None. The reviewer is picked per task. Revisit with automations (T3) | Agreed |
| D3 | Working hours / capacity | 10:00–19:00 IST, Mon–Sat, 7 h/day (PDF proposal) | Agreed |
| D4 | Escalation timings | Keep 0/24/48/72 h for all priorities in T1 | Agreed |
| D5 | Morning summary channel | In-app only. Email later (D16). No WhatsApp | Agreed |
| D6 | Realtime technology | Supabase Realtime (already on Supabase; no new service) | Agreed |

### Ours (the PDF does not cover our schema)

| ID | Question | Answer | Status |
|----|----------|------|--------|
| D7 | Subtasks: merge `subtasks` into `tasks.parent_id`, or keep the table? | Merge (PDF model). One task shape, one set of screens. Max depth 2 | Agreed |
| D8 | **People "dependencies"** have no place in the PDF model (its `task_dependencies` links tasks). *(Sai)* | Teammates in `task_tags` → followers (`task_followers`). A client dependency on an open task → status Waiting on client with `waiting_note` "Waiting on <client>" | Agreed |
| D9 | **Client assignees** (`task_assignees.client_id`); the PDF allows team members only. *(Sai)* | Clients stop being assignees. Migrate: assignee = raiser, status Waiting on client, `client_visible = true` | Agreed |
| D10 | **Client portal visibility.** `client_visible` defaults to false, so migrating hides every task clients see today. *(Sai)* | Existing tasks: `client_visible = true`. New tasks also default `true` until Phase 5 ships the toggle, then default `false`. Client RLS adds `and client_visible` in Phase 5, with the toggle. Client pages keep their routes (UI out of scope) | Agreed |
| D11 | Internal tasks have no project, but `tasks_project_xor` needs exactly one | Replace with: `workspace = 'internal'` → no project; `workspace = 'client'` → exactly one | Agreed |
| D12 | DB-enforced permissions vs "roles in UI only" (accepted V1) | Enforce for task tables in RLS with `security definer` helper functions (PDF requires it). Only the task tables change | Agreed |
| D13 | Rule exceptions: RULES §6 forbids realtime in services, §7 prefers no RPCs / triggers / audit chains | Allow, for tasks only: (a) RPCs `task_transition`, `task_reschedule`, `task_bulk`, `task_add_dependency` (atomic + checks); (b) one `after update` trigger on `tasks` writing `task_activity` for title, due, priority, reviewer; (c) `services/tasks/taskRealtimeService.ts` returns a subscribe / unsubscribe pair, used by one hook. Update RULES §6–7 with these exceptions | Agreed |
| D14 | Rich-text description (PDF) needs an editor dependency | T1: keep plain text + existing mention picker. Rich text later, as its own phase | Agreed |
| D15 | Upload limit: PDF wants 200 MB; Supabase Storage default is 50 MB | 50 MB in T1; raise the bucket limit later if the plan allows | Agreed |
| D16 | Job runner for reminders, escalation, summary, recurrence | `pg_cron` calling SQL functions for in-app notifications. Email (summary) through an Edge Function with the Resend key as a Supabase secret, added later | Agreed |
| D17 | Feature folder name | Keep `src/features/tasks-management/` and `src/services/tasks/` (no mass move). Only the team route changes | Agreed |
| D18 | Test task "test" (28 Oct) | Soft delete (`deleted_at`), not the PDF's hard delete: same result on screen, and reversible | Agreed |
| D19 | Scope cuts (see [Not building](#not-building)) *(Sai)* | Agreed as listed. Emoji reactions are cut too | Agreed |

## Target model

Names follow our conventions; people are `team_members.id` (the PDF's `users`).

### `tasks` (extend the existing table)

New columns: `key` (text unique, from sequence `task_key_seq`, `DC-<n>`, never reused), `parent_id` (→ tasks), `workspace` (`client` | `internal`), `type` (`design`, `video_edit`, `copy`, `ads`, `posting`, `report`, `meeting`, `admin`, `other`), `reviewer_id` (→ team_members), `start_date`, `due_at` (timestamptz), `due_has_time` (bool; false = 19:00 IST), `estimate_minutes`, `labels` (text[]), `blocked_reason`, `waiting_note`, `client_visible` (bool; default per D10), `sort_order` (float), `started_at`, `completed_at`, `cancelled_at`, `reopened_count` (int, default 0), `version` (int, for optimistic locking), `deleted_at`.

Changed: `status` → `todo`, `in_progress`, `in_review`, `waiting_on_client`, `blocked`, `done`, `cancelled`. `priority` adds `urgent`. `raised_by` = existing `created_by_team_member_id` (no rename).

Removed in the cleanup phase only: `eta_date`, `eta_time`, `assigned_to_team_member_id`, `client_id`, `dependency_client_id`.

Kept as join tables (our pattern, gives FKs and simple RLS) instead of the PDF's arrays: `task_assignees` (first by `created_at` = owner) and new `task_followers`. `tracked_minutes` is a sum over `time_entries`, not a column.

### Other tables

| PDF table | Here | Phase |
|-----------|------|-------|
| `task_checklist_items` | New | 8 |
| `task_dependencies` | New (task → task, finish-to-start) | 8 |
| `task_comments` | Rename `task_messages`; add `parent_comment_id`, `edited_at`, `deleted_at` if missing | 9 |
| `task_attachments` | New + Storage bucket `task-attachments` (signed URLs) | 9 |
| `task_activity` | New | 1 |
| `notifications` | Extend: `task_id`, `actor_id`, `done_at`, `snoozed_until`; new `notification_type` values | 10 |
| `saved_views` | New `task_saved_views`, same shape as the CRM saved views (`crmPreferencesService`) | 6 |
| `user_capacity` | New `team_member_capacity` | 14 |
| `task_recurrences`, `task_templates` | New | 15 |
| `time_entries` | New `task_time_entries` | 16 |
| `automation_rules` (+ run log) | New | 17 |

### Lifecycle

Exactly the PDF's "Task lifecycle" table: actions, who may run them, required inputs, side effects. The rules live in one pure util, `utils/taskTransitions.ts` (action → allowed from-statuses, roles, required fields), tested, and mirrored in the `task_transition` RPC, which is the only way status changes. Derived flags (Overdue, Due soon, Blocked by dependency, Unassigned reviewer) are computed in utils, never stored.

### Screens and shared pieces

| Need | Use |
|------|-----|
| Sections (My Tasks, All tasks, Projects, Inbox, Reports) | Layout route + `UnderlineTabs` + one shared header, as CRM does (`CrmLayout`, `CrmSection`; [DESIGN.md](../engineering/DESIGN.md)). On mobile the tabs scroll; no new bottom bar |
| View switch (List, Board, Calendar, …) | `SegmentedControl` |
| List | `DirectoryTable` (+ `useBulkSelectColumns`, `usePersistedColumnIds`) |
| Board | Copy `crm/components/LeadsBoard` (native drag, `VirtualizedList` columns) |
| Drawer | shadcn `sheet` (right, 720 px; full screen below `md`) |
| Filters | `ListingFiltersChrome` / `ListingFiltersSheet` + `ListingSearchInput`; values in the URL via `useUrlParam` |
| Data | `useFetch`; reload on events with `useWindowEvents` |
| Dialogs, confirm | `useFormDialogState`, `useDialogConfirm`, `ConfirmationModal` |
| Chat | `features/chat/hooks/useChatThread` + existing `TaskChat` |
| Toasts | `showToast` / `showActionToast` on every write and failure |
| Badges | `TaskPriorityBadge`, `TaskStatusBadge` (extend, do not copy) |
| Dates | `date-fns` (already installed) |

New dependencies need owner approval first. Command menu (Cmd/Ctrl+K): shadcn `command` (adds `cmdk`).

## Not building

Agreed (D19). Each item can return as its own phase later.

- REST `/api/*` layer or WebSocket service (Supabase tables, RPCs, Realtime instead).
- Offline edit queue (NFR "queued for 1 minute"): show "Saving…" and an error toast instead.
- Virus scan, video poster and thumbnail generation: the browser previews images, PDFs and videos directly.
- Free-text RRULE: repeat presets only.
- A generic automation builder in T3's first cut: the three default rules ship as fixed, switchable rules first (Phase 17).
- Emoji reactions on comments.
- WhatsApp summary (D5).

## Phases

T1 = Phases 0–12 (PDF Release T1 – Core). T2 = 13–16. T3 = 17–18.

**Checkpoint:** after Phase 5 is the planned place to pause (see [Checkpoint](#checkpoint--safe-to-stop)).

### Phase 0 — Decisions (no code) ✅ 2026-12-14

D1–D19 answered, RULES §6–7 updated for D13, TASKS.md and MEMORY.md updated.

### Phase 1 — Schema foundation (additive): ✅ 2026-12-14

**Needs:** D1, D7, D11, D13.

- Migration `113_task_management_foundation.sql`: add the new `tasks` columns (nullable at first), `task_key_seq`, `task_followers`, `task_activity`, indexes (`status + due_at`, `parent_id`, `key`, `task_activity(task_id, created_at)`; project columns are already indexed). Widen the `status` and `priority` checks to allow **both** old and new values. Replace `tasks_project_xor` per D11. The `task_activity` trigger (D13b).
- No data changes, no UI changes. The current app keeps working.
- Add the new columns to `TASK_SELECT` and the domain types only if a phase needs them; not yet.

**Done when:** migration applied; current task pages work unchanged. Apply it: [database.md](../engineering/database.md).

### Phase 2 — Data migration

Split in three so each step deploys safely on its own. Mapping: PDF "Migration mapping" + D8–D10.

#### Phase 2a — Backfill (database only): ✅ 2026-12-14

- Migration `114_task_management_backfill.sql`: keys `DC-1…` by `created_at` (now the column default), `eta_date + eta_time` (IST) → `due_at`, 7:00 PM → `due_has_time = false`, `completed_at = updated_at` for completed tasks, `task_assignees` rows for legacy single-assignee tasks.
- A temporary trigger `sync_task_legacy_fields` keeps `due_at` and `completed_at` in step while the app still writes `eta_*` and old statuses.
- No app change. No test task exists in live data, so D18 has nothing to delete.

**Done when:** applied; every task has a key and `due_at`; counts by status unchanged.

#### Phase 2b — New status and due fields: ✅ 2026-12-14

- Migration `115_task_statuses_and_due.sql`: `pending` → `todo` (`in_progress` if an assignee wrote in chat), `completed` → `done`, on tasks **and subtasks**; `eta_date` / `eta_time` become optional on tasks; a trigger keeps `completed_at` until Phase 3's RPC.
- App: tasks read and write `due_at` through `utils/taskDueUtils.ts`. The domain type still exposes `eta_date` / `eta_time` (derived), so screens are unchanged. Subtasks keep their own columns until 2c.
- The previous app cannot write after `115`: apply it and push together.

**Done when:** applied and deployed; a task can be created, edited and completed on the live site.

#### Phase 2c — Subtasks and followers: ✅ 2026-12-14

- Migration `116_subtasks_and_followers.sql`: `subtasks` → child `tasks` (same ids; a trigger keeps a child on its parent's project), their assignees into `task_assignees`, `task_tags` → `task_followers`. The only task with a client dependency is done, so nothing moves to Waiting on client. It stops with an error if a client-raised subtask exists.
- App: subtask screens read and write child tasks (`DB.SUBTASKS` now points at `tasks`); task lists show top-level tasks only; "Dependencies" is now "Followers"; clients are no longer offered as assignees (D9).
- Clients see subtasks but cannot add, edit or delete them (owner, 2026-12-14).

**Done when:** applied and deployed; old subtasks open from their task, and one can be added.

### Phase 3 — Lifecycle and permissions

**Needs:** D12, D13. Split so the live app never breaks: actions first, locking down after they are deployed.

#### Phase 3a — Action buttons: ✅ 2026-12-14

- `utils/taskTransitions.ts` + tests (rules in `constants/taskTransitions.ts`, the PDF lifecycle table).
- Migration `117_task_transition.sql`: RPC `task_transition(task_id, action, note, reviewer_id)` checks role and rules, sets timestamps and counters, writes `task_activity`, sends notifications. Additive only.
- Status dropdowns are gone; action buttons on task and subtask pages (`services/tasks/taskTransitionService.ts`). All seven statuses show in badges and filters.

**Done when:** applied and deployed; each action works from the UI for the right people.

#### Phase 3b — Lock down: ✅ 2026-12-14

- Migration `118_task_permissions.sql`: team RLS on `tasks`, `task_assignees`, `task_followers`, `task_messages`, `task_activity` per the PDF permissions table. Status, reviewer and raiser change only through `task_transition` (admins and managers exempt). `version` goes up on every update.
- App: edits send `version` and say when someone else updated first; a refused delete shows why (`services/tasks/taskWriteGuards.ts`).
- Client policies are unchanged; `client_visible` is Phase 5.

**Done when:** applied and deployed; each role can do what the table allows and no more.

### Phase 4 — New route and My Tasks

#### Phase 4a — Route and My Tasks: ✅ 2026-12-14

- `/team-portal/tasks` (My Tasks) and `/team-portal/tasks/all` (the earlier list), tabs on both; `/team-portal/tasks-management/*` redirects.
- Sections from `utils/myTaskSections.ts` (tested at India midnight), collapsible with counts; empty state; "View as" for admins and managers.
- Detail URLs still use the task id; keys in URLs come with the Phase 5 drawer. Projects and Inbox tabs appear with the phases that build them.

#### Phase 4b — Move between sections: ✅ 2026-12-14

- Drag a row, or use its Move menu (touch and keyboard), to Today, Tomorrow or Later. The time of day is kept and never lands in the past. Later is 8 days out, one past the Upcoming window.
- Migration `119_task_reschedule.sql`: RPC `task_reschedule` checks access, requires a reason for an overdue task and records it in `task_activity`.

**Done when:** applied and deployed; an overdue task asks for a reason when moved.

### Phase 5 — Task drawer and task page

#### Phase 5a — Drawer: ✅ 2026-12-14

- `?task=DC-142` opens a drawer from My Tasks, All tasks and project task lists; Esc closes; J / K move through the list behind it.
- Drawer: key, title, action buttons, Edit, details, subtasks, Comments · Activity. A subtask opens with its details, actions and activity.
- `hooks/useTaskDetail.ts` is shared by the drawer and the task page. Reviewers can now open the tasks they review.

#### Phase 5b — Client visibility: ✅ 2026-12-14

- Migration `120_task_client_visibility.sql`: `client_visible` defaults to `false`, `client_can_access_task` requires it (D10), and a subtask follows its parent.
- App: "Visible to client" switch in the task dialog, shown on task details. Existing tasks stay visible.

#### Phase 5c — Edit in place and task page: ✅ 2026-12-14

- Header: key, Overdue chip, title and priority edited in place with "Undo"; menu with Copy link, Duplicate (tasks only) and Delete. Quick add for subtasks; a subtask description is optional.
- `/team-portal/tasks/:key` (and old id and subtask links) render the same view as the drawer, in two columns (`pages/TaskPage.tsx`). The old detail pages are gone.
- Left out on purpose: other fields are edited in the Edit dialog (which also moves a task to another project); "convert to subtask" is not built.

**Done when:** every task opens in the drawer from any list and by link.

### Checkpoint — safe to stop

After Phase 5 the app is complete on its own: new statuses with actions, My Tasks as the default page, and every task open in the drawer. Lists, filters and the create form are the ones from before, still working.

Before pausing:

1. Every migration written is applied (`bun run db:status`: Local and Remote match).
2. Everything is committed and pushed, and the live site passes the Phase 4 and 5 smoke lists.
3. [TASKS.md](../engineering/TASKS.md) says "Paused at checkpoint; next: Phase 6".

To resume: read TASKS.md, then Phase 6.

### Phase 6 — List, Board, filters, search, saved views

Built in parts. **6a ✅ 2026-12-15:** filters on All tasks: Assignee, Reviewer, Raised by (each with "Me"), Priority, Due (Overdue, Today, Tomorrow, This week, Next week, No date). They are URL params; AND across filters, OR within one (`utils/taskFilters.ts`, tested; weeks run Monday to Sunday in India time). Added "Recently updated" sort. **6b ✅ 2026-12-15:** `?view=board` on All tasks shows a column per status (virtualized, count per column, mobile status picker). Dragging a card runs the lifecycle action that ends in that column and asks for a reason or reviewer when needed; a move nobody may make shows an error toast. Cards show key, project, title, due date (red when overdue), priority and assignee initials. Board by Assignee or Priority, per-column estimate totals, checklist and subtask progress on cards wait for estimates and checklists. **6c ✅ 2026-12-15:** the All tasks List groups by Status (default), Assignee, Project, Priority, Due or none (`?group=`; a task with several assignees sits under the first) and lets each person choose and order columns (Key, Title, Project, Raised by, Assignees, Priority, Due, Status, Updated; kept in this browser). Grouped lists are not paginated. Reviewer, Start, Estimate, Tracked and Labels columns, "Type" grouping, inline edit, multi-select beyond delete and keyboard row navigation wait for the data they need. **6d ✅ 2026-12-15 (`121` applied):** "Views" menu on All tasks: six system views (My open tasks, Overdue, Due this week, Waiting on client, No reviewer, Recently completed), your own saved views and views teammates shared. A view is the page's URL query (filters, sort, group, List or Board); applying one replaces the URL. Table `task_saved_views`; owner deletes, admins and managers delete shared ones. "Completed this week" became "Recently completed" (status Done, newest update first) because the list does not load the completion date. Reviewer filter gained "No reviewer". **6e ✅ 2026-12-15:** a search button in the team header and Ctrl/Cmd+K open one box that finds tasks (key, title, description), people and projects as you type. A key such as DC-142 puts that task first. A task opens in the drawer; a person or project opens All tasks filtered to them. Hidden from the Sales role. Built on a Dialog with plain arrow-key navigation (no new library). Phase 6 is done.

- View switch in the URL. List on `DirectoryTable`: group by Status / Assignee / Project / Priority / Due / Type / None; columns chosen and kept (`usePersistedColumnIds`); inline edit; multi-select.
- Board: copy `LeadsBoard`; drag runs the transition (asks for reason / reviewer when required); per-column count and estimate.
- Filters (FR-5) as URL params, AND across filters, OR within one. Pure `utils/taskFilters.ts` + tests. Sort: Due, Priority, Created, Updated, Manual (`sort_order`).
- Saved views: `task_saved_views` table + service, copied from CRM saved views; six system views as constants.
- Search: Cmd/Ctrl+K command menu (shadcn `command`) over key, title, description, people, projects; typing a key opens it. List / Board use `VirtualizedList` past 100 rows.

**Done when:** all PDF filters, both views and saved views work; List loads under 800 ms with 200 open tasks.

### Phase 7 — Create: quick add, full form, duplicate

- Quick add box on lists and board columns, and `Q` / `C` anywhere. Pure parser `utils/quickAddParser.ts` (`@person`, `!priority`, `#type`, dates such as "tomorrow 5pm", "fri") returning `Result<…>`, with the PDF's 30 test phrases as tests. Parsed parts shown as chips before save.
- Full form (Shift+Enter / "More options") extends the current `TaskDialog`: every new field. Past due date warns ("Create as overdue?"), does not block.
- Duplicate copies fields, checklist and subtasks; not comments, time or history.

**7a ✅ 2026-12-15:** a "+" button in the team header, and Q or C anywhere outside a text field, open Quick add. One line such as `Menu design @Sriram tomorrow 5pm !high #design` becomes title, person, due date and time, priority and type, shown as chips before saving. `@me`, `@name` (any word of a name), `!high/med/low/urgent`, `#design/video/copy/ads/post/report/meeting/admin`; dates: today, tomorrow, weekdays (`fri`, `next fri`), `in 3 days/2 weeks`, `20 dec`, `dec 20`, `2026-12-30`; times: `5pm`, `5:30pm`, `17:45`, `noon`. No date means the end of today. A project is picked in the dialog (tasks still need one). Past times warn, they do not block. It closes at once and the result arrives as a toast; open lists reload. The PDF gives one example phrase, not 30, so `quickAddParser.test.ts` holds 31 of our own. The `type` column is saved but not shown yet.
**7b ✅ 2026-12-15:** a quick-add line above the List and the Board on All tasks (Enter opens Quick add with the phrase, and the project when one is filtered; one box for the page, not one per Board column). The task form has a Type field (shown on the task too). A new task with a past ETA asks "Create as overdue?". Duplicate now copies subtasks (back to To do). Left out until something uses them: Start date, Estimate, Labels, Reviewer in the form (the reviewer is set when sending for review), Attachments, Repeat, Template, and the leave warning (needs `user_capacity`).

**Done when:** the phrases pass and quick add saves optimistically; duplicate and the overdue prompt work.

### Phase 8 — Checklist, dependencies, subtasks rules ✅ done (8a, 8b, 8c)

- `task_checklist_items` + service: add, tick, reorder (drag), convert to subtask. Drawer shows "3/5".

**8a ✅ 2026-12-15 (migration `122`, written, applied only after the owner approves):** every task has a Checklist above Subtasks, in the drawer and on the task page, with "3/5" beside the heading. Add with Enter, tick, click a title to rename, drag the grip to reorder, delete (asks first), and "make a subtask" (creates the subtask first, then removes the item; yours, medium, due with the task). Those who may edit the task, or are assigned to it, can change it; everyone else who can see the task (clients on visible tasks too) sees it read-only, and it is hidden when empty. Not shown on list rows or cards (would need a count per row). Subtasks have no checklist yet.
**8b ✅ 2026-12-15 (migration `123` applied 2026-12-15):** every task has a Dependencies section (drawer and task page) with "Blocked by" and "Blocking". Those who may edit the task search by key or title (the Ctrl+K search) and click a result to add a blocker; a loop is refused with "Would create a loop: DC-12 -> DC-15 -> DC-12" shown as a toast; the X removes a blocker. Each row links to its task. A lock with "Blocked by DC-n" shows on My Tasks rows, All tasks list rows and board cards while any blocker is not done, cancelled or deleted (rows share one query per render). Completion rules are unchanged (8c). The lock is not on the mobile sheet rows.
**8c ✅ 2026-12-15 (migration `124` applied 2026-12-15):** completing a task (Complete or Approve) is refused while a blocker or a subtask is not done or cancelled; the message lists their keys ("Cannot complete DC-4 yet. Open blockers: DC-9. Open subtasks: DC-5."). A dialog then offers "Complete anyway" (Manager / Admin; skips blockers and subtasks) and "Leave them open" (Admin only; completes the parent and leaves open subtasks open, but does not skip an open blocker). Anyone else only sees the message. The override is recorded in the task's activity (`override`). The RPC gains `p_override text default null`; the old 4-argument function is dropped in the same migration, so old callers keep working. When a task becomes done or cancelled, each still-open task it was blocking, with no other open blocker, notifies each of its assignees once ("Task unblocked"; the person who completed it included). Rules mirrored in `utils/taskCompletionGuard.ts` (tests). Project-manager-only people cannot override (role manager / admin only).
- `task_dependencies` + RPC `task_add_dependency` rejecting cycles with "Would create a loop: DC-12 → DC-15 → DC-12". Drawer "Blocked by" / "Blocking", searchable. Lock icon + tooltip on blocked rows.
- Complete is refused while blockers or subtasks are open; "Complete anyway" (Manager / Admin), "Leave them open" (Admin) per FR-6. Unblocked tasks notify their assignees (from the transition RPC).

**Done when:** QA items for cycles and blocked completion pass.

### Phase 9 — Comments, realtime, attachments (9a comments, 9b realtime + unread, 9c attachments)

**9a ✅ 2026-12-15 (migration `125` applied 2026-12-15):** `task_messages` is renamed `task_comments` (`DB.TASK_COMMENTS`, `taskCommentsService`) with `parent_comment_id`, `edited_at`, `deleted_at`. Comments have one level of replies (Reply button, "Replying to" bar above the composer), edit your own (shows "edited"), and delete (own; admins and managers any) which is a soft delete: a deleted comment with replies shows "Comment deleted", otherwise it disappears. A task key such as DC-142 in a comment renders as a chip linking to `/team-portal/tasks/DC-142` with the task's live status (one query for all keys on screen; plain link when not found; clients see plain text). `@` and `/` mentions unchanged; project chat is unchanged (no replies). The migration also leaves a temporary updatable view `task_messages` so the live app keeps working until this deploys; drop it in a later cleanup migration. `task_transition` now writes its "request changes" note to `task_comments`. Pure logic in `taskCommentThreads.ts` and `taskKeyUtils.ts` (tests).

**9b ✅ 2026-12-15 (migration `126` applied 2026-12-15):** Supabase Realtime (`task_comments` and `tasks` added to the `supabase_realtime` publication). `services/tasks/taskRealtimeService.ts` returns the unsubscribe function; one hook `useTaskRealtime` is used by the drawer / task page (that task's row and comments) and by My Tasks and All tasks (any task change), debounced 500 ms so bursts reload once. If realtime cannot connect nothing is shown and the screens work as before. The "refresh after send" text is gone. New table `task_comment_reads (task_id, team_member_id, last_read_at)` (own rows only); RPC `task_unread_counts(uuid[])` returns unread comments by others per task. A count badge shows on My Tasks rows, All tasks list rows and board cards (`useTaskUnread`, one query for all visible rows). The comments are marked read 1 s after they show (and again when new ones arrive while open); the drawer scrolls once to the first comment that was unread on open. Pure logic in `taskUnread.ts` (tests). Clients are unchanged (no live updates, no badges).

**9c ✅ 2026-12-15 (migration `127` applied 2026-12-15):** private Storage bucket `task-attachments` (50 MB per file, any type) and table `task_attachments` (`DB.TASK_ATTACHMENTS`, `taskAttachmentsService`). An "Attachments" section sits in the drawer and on the task page: a drop zone plus "Add files" button ("Uploading..." while it runs), then a list with thumbnail or icon, name, size, who and when, Download, and Delete (confirmation; uploader or admin / manager; soft delete, the stored file stays). Images, PDFs and videos open in a preview dialog from a short-lived signed link (10 min; download links last 60 s). A file over 50 MB is refused before upload with "\"x\" is 120 MB. Files can be up to 50 MB." A paperclip in the comment composer attaches files to that comment (`comment_id`); they show under the comment with the same preview. Anyone who can see a task can add files (same as commenting); storage policies use the task id in the first path segment, so no access to the task means no file. Clients with access to the task can read files but cannot add them (portal comments have no paperclip). The list reloads after any add or delete, when the task changes and when comments change; there is no new realtime channel. Pure logic in `attachmentFiles.ts` (tests). Not built: virus scan, thumbnail generation. **Phase 9 done.**
- Rename `task_messages` → `task_comments` (migration + `DB.TASK_COMMENTS`); threads, edited / deleted markers, task-key chips with live status. Keep `useChatThread`.
- Realtime (D6, D13c): one hook subscribes to the open task's comments and row; lists subscribe to `tasks` changes and refetch. Updates show within 2 s; remove the "refresh after send" note from PRD.
- Unread comment count on rows; the drawer scrolls to the first unread.
- Attachments: Storage bucket (D15 limit), `task_attachments` rows, drop zone in the drawer and in comments; inline image / PDF / video preview.

**Done when:** two browsers see each other's comments, status and field changes within 2 s.

### Phase 10 — Inbox and in-app notifications

Parked by the owner 2026-12-15; see TASKS.md Later.

- Extend `notifications` (columns + types: assigned, review requested, changes requested, mention, comment on followed task, status changed on raised task, due reminder, overdue, unblocked, escalation). Inserts come from the transition RPC and the comment / assignee services.
- Inbox tab: grouped by task, open, Done (`E`), snooze (1 h, tomorrow, next week), mark all done; count on the bell. Keep the current notifications page working for other types.
- Followers: raiser and assignees follow automatically.

**Done when:** each event type creates exactly one item for the right people.

### Phase 11 — Bulk actions and shortcuts

- Bulk bar on `useBulkSelectColumns`: status (valid transitions only), assignee, reviewer, priority, due (set or shift N days), project, labels, delete (Admin, `ConfirmationModal`). RPC `task_bulk` runs one transaction and returns per-task results. Undo for 10 s (toast action).
- Shortcuts from one constants file (`constants/taskShortcuts.ts`) and one hook; `?` opens the sheet. Ignored while typing in inputs.

**11 ✅ 2026-12-15 (migration `128` applied 2026-12-15):**
- **Bulk bar** (All tasks, List view): tick rows (checkboxes now show for everyone, not only admins) and a bar shows the count with Status, Priority, Assignee, Reviewer, Due, Project and Clear; on a phone it scrolls sideways. Status offers only lifecycle actions valid for every selected task for the viewer (`commonStatusActions`); a reason or reviewer is asked once for the batch. Assignee is Replace or Add one person; Due is Set date (end of day IST) or Shift days (+3 / -2); Project moves client tasks (not subtasks or internal tasks). Delete is the existing admin-only delete with its confirmation.
- **RPC `task_bulk(task_ids, action, payload)`** (security invoker, so row level security and `can_manage_task_people` decide per task exactly as for a single edit; status calls `task_transition`, so rules, notes, notifications and activity stay in one place). One transaction; each task is its own savepoint; returns `[{task_id, ok, error, previous}]`. The toast says "7 done, 2 failed: DC-4 (Not allowed), …".
- **Undo 10 s** (toast button) for priority, due, assignee, reviewer and project: the client sends the returned `previous` values back with action `restore`. Not offered for status (notifications and activity cannot be unsent) or delete.
- **Labels skipped:** the UI has no labels today (`task_tags` is legacy and dropped in the T1 cleanup).
- **Delete is a hard delete today** (`deleted_at` exists but no list filters it), so the delete undo is not offered.
- **Shortcuts:** one list in `constants/taskShortcuts.ts`, `?` opens the sheet (`useTaskShortcuts`, `TaskShortcutsSheet`). Q / C, J / K, Ctrl/Cmd+K and Esc keep working and are listed. Not built: row focus and X (no row focus exists), E / S on an open task (C already means quick add, and lifecycle actions can need a reason). Full list: [PRD shortcuts](PRD.md#task-keyboard-shortcuts).
- Pure logic in `taskBulk.ts` and `taskBulkPayload.ts` (tests).

**Done when:** every PDF shortcut works and bulk changes can be undone.

**UI redesign (in progress, 2026-12-15; UI only, no data change):**
- **Step 1, All tasks:**
  - One header (title, one line, quick add and Add task). The "Task Management" card title is gone.
  - One filter row: search, Status / Project / Due (`FilterSelect`), Assignee (`FilterMenu`), and "Filters · N" holding Client, Reviewer, Raised by and Priority. Clear all sits at the end. On a phone the filters move into a sheet.
  - View row: List / Board, Sort, Views, Group, Columns.
  - Raised by / for me moved into Views as system views, with a removable chip.
  - The bulk bar sits in the list header (Status, Priority, More: assignee, reviewer, due, project, delete).
  - Status badges are coloured from the `--status-*` tokens. Due dates are short and red when overdue. Phones get cards.
  - Fix: the people, priority and due filters are written to the URL in one go (`useTaskAdvancedFilters`). Before, only the last one stuck.
- **Step 2, My Tasks:**
  - Sections are cards with a count badge and a collapse arrow, plus a drag handle on desktop.
  - A summary line (overdue, due today, to review) and "Viewing: …" (`FilterSelect`) replace the large picker in the header.
- **Step 3, drawer and task page:**
  - Header: key, status and Overdue chips, with "open full page" and the ⋯ menu on the right, then the title.
  - Action row: the next lifecycle step as the main button, the other steps in "More" (Cancel shown in red), Edit, and Priority as a compact select.
  - Details is a card with a two-column label / value grid. Checklist, Dependencies, Attachments and subtask Activity use the same card (`TaskPanel`).
  - Drawer: Details / Comments (count) / Activity tabs. Full page: details left, Comments / Activity right (sticky).
- **Next:** dialogs (step 4).

### Phase 12 — Reminders and escalation (jobs)

Parked by the owner 2026-12-15; see TASKS.md Later.

**Needs:** D4, D5, D16.

- `pg_cron` jobs calling SQL functions: `due_reminders` (5 min; 2 h before, or 10:00 IST for date-only, plus "Remind me"), `overdue_escalation` (15 min; 0 / 24 / 48 / 72 h, once per step, stops when the task is updated), `morning_summary` in-app (09:30 IST, Mon–Sat, only if non-empty), `job_health` (hourly). A `task_job_runs` table logs every run; failures notify Admins.
- Update [php-features.md](../engineering/php-features.md) (task digest replaced) and MEMORY.

**Done when:** each job logs runs and the health alert fires when a job is stopped. **T1 is complete**: run the PDF QA checklist, then the cleanup below.

#### T1 cleanup (after owner sign-off on live data)

Migration dropping `subtasks`, `subtask_assignees`, `task_tags`, `eta_date`, `eta_time`, `assigned_to_team_member_id`, `client_id`, `dependency_client_id`; remove their `DB` entries, selects and dead code (`grep` first), including the unused client-assignee props (`allowedClientIds`, `currentClientId`).

### Phase 13 — Calendar and Timeline (T2)

Calendar month / week by `due_at`, multi-day spans with `start_date`, drag to reschedule, drag on an empty day creates a task. Timeline: bars from start to due, grouped by project or assignee, dependency arrows, drag to shift, warning when a dependency would break. View-only on mobile.

### Phase 14 — Workload and capacity (T2)

`team_member_capacity` (D3 defaults, leaves). Pure util for cells (estimate spread evenly from start to due, no estimate = 1 h; green ≤ 80 %, amber ≤ 100 %, red above), tested. Grid of people × 14 days; click a cell for its tasks; drag to another person or day. Leave warning in the create form.

### Phase 15 — Recurring tasks and templates (T2)

`task_templates` (Settings → Task templates; global or per project; subtasks with relative offsets; five seed templates) and `task_recurrences` (presets only). `recurrence_spawner` job (01:00 IST) creates exactly one next instance; "This task only / This and future" on edit. Tests across month ends and leap years.

### Phase 16 — Time tracking (T2)

`task_time_entries`; one running timer per user (enforced in SQL); timer in the drawer, rows and top bar; manual entries; "How long did this take?" on completion; tracked over 120 % of estimate highlighted.

### Phase 17 — Automations (T3)

The three default rules first (overdue 48 h → notify PM; all subtasks done → parent In review; type design → reviewer = PM) as switchable rules with a run log and loop protection (3 runs per task per minute). The general trigger / condition / action builder only if Sai still needs it after that.

### Phase 18 — Reports (T3)

Reports tab with the view filters: on-time rate (excluding Waiting on client time), throughput, overdue ageing, cycle time, review turnaround, estimate accuracy. SQL views or one RPC per report; charts through `chart.tsx`; each links to the filtered list; CSV export.
