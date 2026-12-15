import type { Subtask, Task } from "@/features/tasks-management/types/types";

/** A complete task with sensible defaults, for tests. */
export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    key: "DC-1",
    client_visible: false,
    type: "other",
    parent_id: null,
    id: "t1",
    sm_project_id: "p1",
    dev_project_id: null,
    other_project_id: null,
    client_id: null,
    dependency_client_id: null,
    title: "Write caption",
    description: null,
    created_by_team_member_id: "m1",
    assigned_to_team_member_id: null,
    priority: "medium",
    eta_date: "2026-12-10",
    eta_time: "10:00",
    status: "todo",
    reviewer_id: null,
    blocked_reason: null,
    waiting_note: null,
    version: 1,
    created_at: "2026-12-01",
    updated_at: "2026-12-01",
    projects: null,
    client: null,
    dependency_client: null,
    created_by: null,
    assigned_to: null,
    followers: [],
    assignees: [],
    ...overrides,
  };
}

/** A complete subtask with sensible defaults, for tests. */
export function makeSubtask(overrides: Partial<Subtask> = {}): Subtask {
  return {
    id: "s1",
    parent_task_id: "t1",
    title: "Shoot photos",
    description: "",
    created_by_team_member_id: "m1",
    created_by_client_id: null,
    assigned_to_team_member_id: null,
    assigned_to_client_id: null,
    priority: "medium",
    eta_date: "2026-12-10",
    eta_time: "10:00",
    status: "todo",
    reviewer_id: null,
    blocked_reason: null,
    waiting_note: null,
    version: 1,
    created_at: "2026-12-01",
    updated_at: "2026-12-01",
    created_by: null,
    created_by_client: null,
    assigned_to: null,
    assigned_to_client: null,
    assignees: [],
    ...overrides,
  };
}
