import { describe, expect, test } from "vitest";

import { toClientTask, toTask } from "../lib/taskRow";

const acme = { id: "c1", client_name: "Acme" };
const row = (values) => ({
  id: "t1", due_at: "2026-12-20T11:30:00+00:00", sm_project: null, dev_project: null, other_project: null,
  client_id: null, client: null, assigned_to_team_member_id: null, assigned_to: null,
  task_followers: [], task_assignees: [], blocked_by: [], ...values,
});

describe("the assignees of a task", () => {
  test("missing names become a dash, and rows without a person are left out", () => {
    const task_assignees = [
      { team_member_id: "t1", client_id: null, team_members: null, clients: null },
      { team_member_id: null, client_id: null, team_members: null, clients: null },
    ];
    expect(toTask(row({ task_assignees })).assignees).toEqual([
      { team_member_id: "t1", client_id: null, team_member: { id: "t1", member_name: "—" }, client: null },
    ]);
  });

  test("an old task takes the team member on the task itself, then the client, else none", () => {
    expect(toTask(row({ assigned_to_team_member_id: "t1", client_id: "c1" })).assignees[0].team_member_id).toBe("t1");
    expect(toTask(row({ client_id: "c1" })).assignees).toEqual([
      { team_member_id: null, client_id: "c1", team_member: null, client: { id: "c1", client_name: "—" } },
    ]);
    expect(toTask(row()).assignees).toEqual([]);
  });
});

test("the client is the one on the task, then the name of the project's client, else a dash", () => {
  const sm_project = { id: "p1", manager_id: null, clients: acme };
  expect(toTask(row({ client_id: "c1", client: acme })).client).toEqual(acme);
  expect(toTask(row({ client_id: "c1", sm_project })).client).toEqual(acme);
  expect(toTask(row({ client_id: "c2", sm_project })).client).toEqual({ id: "c2", client_name: "Acme" });
  expect(toTask(row({ sm_project })).client).toBeNull();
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
