// A complete task with sensible defaults, for tests
export function makeTask(overrides = {}) {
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
    created_by: null,
    assigned_to: null,
    followers: [],
    assignees: [],
    ...overrides,
  };
}

// A complete subtask with sensible defaults, for tests. A subtask is a task with a parent
export function makeSubtask(overrides = {}) {
  return makeTask({ id: "s1", key: "DC-2", parent_id: "t1", title: "Shoot photos", ...overrides });
}

// No filter is set
export const EMPTY_TASK_FILTERS = { assignees: [], reviewers: [], raisedBy: [], priorities: [], due: "" };
