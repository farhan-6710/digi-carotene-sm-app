# Task management: decisions and remaining work

Spec: [Developer Requirements v1](./product/specs/Digi%20Carotene%20Task%20Management%20-%20Developer%20Requirements%20v1.pdf). Built behaviour: [PRD.md](./PRD.md#tasks). Where this file and the spec differ, this file wins: the spec was written without our schema.

Phases 0–9 and 11 are built (migrations `113`–`128`, whose comments cite the phase numbers). Their build notes are in `git log`.

## Working rules

- One phase at a time, each ending in a working app. Stop for owner review.
- A phase starts only when its decisions are agreed.
- End each phase with the checks in [RULES.md](./RULES.md), updated docs and a short owner smoke list (desktop and 375 px).

## Decisions

Closed 2026-12-14 (owner delegated). *(Sai)* changes what people see.

| ID | Answer |
|----|--------|
| D1 | Task keys are `DC-<n>` for all clients; a per-client prefix breaks when a task moves |
| D2 | No default reviewer per task type |
| D3 | Capacity 10:00–19:00 IST, Mon–Sat, 7 h a day |
| D4 | Escalation at 0 / 24 / 48 / 72 h for all priorities |
| D5 | Morning summary in-app only; email later; no WhatsApp |
| D6 | Supabase Realtime |
| D7 | Subtasks are `tasks.parent_id`, max depth 2 |
| D8 | Old people "dependencies" became followers; `task_dependencies` links tasks *(Sai)* |
| D9 | Clients are not assignees *(Sai)* |
| D10 | Clients see only `client_visible` tasks; new tasks default off *(Sai)* |
| D11 | Internal tasks (`workspace = 'internal'`) have no project; client tasks have exactly one |
| D12 | Task permissions are enforced in RLS |
| D13 | Tasks may use RPCs, an activity trigger and realtime; elsewhere keep SQL simple |
| D14 | Plain-text description for now |
| D15 | 50 MB upload limit |
| D16 | Jobs run on `pg_cron`; email through an Edge Function later |
| D17 | Keep the `tasks-management` and `services/tasks` folder names |
| D18 | Test data is soft deleted, not hard deleted |
| D19 | Scope cuts agreed, including emoji reactions *(Sai)* |

## Remaining

| Phase | Scope |
|-------|-------|
| UI redesign, step 4 | dialogs |
| 10 (parked) | Inbox: notification task, actor, done and snooze; more types; automatic followers |
| 12 (parked) | `pg_cron` jobs: due reminders (2 h before, or 10:00 IST), overdue escalation, 09:30 summary, job health; `task_job_runs` log |
| 13 | Calendar and timeline |
| 14 | Capacity (`team_member_capacity`) and workload grid; leave warning |
| 15 | Recurring tasks and templates |
| 16 | Time tracking (`task_time_entries`), one timer per user |
| 17 | Automations: overdue 48 h notifies PM; all subtasks done sets In review; design type sets PM as reviewer |
| 18 | Reports: on-time rate, throughput, ageing, cycle time, review turnaround, CSV |

Not built yet and waiting for data or demand: start date, estimate, labels, rich text, "convert to subtask".

## Cleanup owed (after owner sign-off on live data)

A migration dropping `subtasks`, `subtask_assignees`, `task_tags`, `eta_date`, `eta_time`, `assigned_to_team_member_id`, `client_id`, `dependency_client_id` and the temporary `task_messages` view, with the dead code (including unused client-assignee props). Task delete is still a hard delete.
