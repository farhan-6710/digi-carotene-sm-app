import { describe, expect, test } from "vitest";

import { toClientTask, toTask } from "../lib/tasks/taskRow";

const row = (values) => ({
  id: "t1", due_at: "2026-12-20T11:30:00+00:00", sm_project: null, dev_project: null, other_project: null,
  task_followers: [], task_assignees: [], blocked_by: [], ...values,
});

describe("the assignees of a task", () => {
  const assignee = (id, created_at, team_members = { id, member_name: id }) => ({ team_member_id: id, created_at, team_members });

  test("a missing name becomes a dash", () => {
    const task_assignees = [assignee("m1", "2026-12-01T00:00:00+00:00", null)];
    expect(toTask(row({ task_assignees })).assignees).toEqual([
      { team_member_id: "m1", team_member: { id: "m1", member_name: "—" } },
    ]);
  });

  test("the one who was assigned first comes first, then by id, and also stands on its own", () => {
    const task_assignees = [
      assignee("m3", "2026-12-02T00:00:00+00:00"),
      assignee("m2", "2026-12-01T00:00:00+00:00"),
      assignee("m1", "2026-12-02T00:00:00+00:00"),
    ];
    const task = toTask(row({ task_assignees }));
    expect(task.assignees.map((person) => person.team_member_id)).toEqual(["m2", "m1", "m3"]);
    expect(task).toMatchObject({ assigned_to_team_member_id: "m2", assigned_to: { id: "m2", member_name: "m2" } });
  });

  test("a task without people has none", () => {
    expect(toTask(row())).toMatchObject({ assignees: [], assigned_to_team_member_id: null, assigned_to: null });
  });
});

test("the due time is a date and time in India", () => {
  expect(toTask(row())).toMatchObject({ eta_date: "2026-12-20", eta_time: "5:00 PM" });
  expect(toTask(row({ due_at: "2026-12-19T18:30:00Z" }))).toMatchObject({ eta_date: "2026-12-20", eta_time: "12:00 AM" });
});

test("a client does not get what their pages do not show", () => {
  const internal = { version: 3, client_visible: true, reviewer_id: "m1", blocked_reason: "Budget", waiting_note: "Photos" };
  const task = JSON.parse(JSON.stringify(toClientTask(toTask(row({ ...internal, parent_id: null })))));
  expect(task.waiting_note).toBe("Photos");
  for (const name of ["version", "client_visible", "reviewer_id", "blocked_reason", "blocked_by", "created_by_team_member_id"]) {
    expect(task, name).not.toHaveProperty(name);
  }
  // The page of a subtask does show why it is blocked
  expect(toClientTask(toTask(row({ ...internal, parent_id: "t0" }))).blocked_reason).toBe("Budget");
});
