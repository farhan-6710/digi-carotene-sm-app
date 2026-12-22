import { describe, expect, test } from "vitest";

import { toBulkValues, EMPTY_PICK_STATE } from "@/utils/tasks/taskBulkValues";

const state = (patch) => ({ ...EMPTY_PICK_STATE, ...patch });

describe("toBulkValues", () => {
  test("needs a person for reviewer and assignee", () => {
    expect(toBulkValues("reviewer", state({}))).toBeNull();
    expect(toBulkValues("reviewer", state({ personId: "p1" }))).toEqual({ reviewer_id: "p1" });
    expect(toBulkValues("assignee", state({ personId: "p1", assignMode: "add" }))).toEqual({
      team_member_id: "p1", mode: "add",
    });
  });

  test("splits a project key into kind and id", () => {
    expect(toBulkValues("project", state({ projectKey: "dev:abc" }))).toEqual({ kind: "dev", project_id: "abc" });
    expect(toBulkValues("project", state({ projectKey: "nope" }))).toBeNull();
  });

  test("sets a due date at the end of the IST day", () => {
    expect(toBulkValues("due", state({ date: "2026-12-20" }))).toEqual({
      due_at: "2026-12-20T13:30:00.000Z", due_has_time: false,
    });
    expect(toBulkValues("due", state({ date: "20/12/2026" }))).toBeNull();
  });

  test("shifts the due date by whole days", () => {
    expect(toBulkValues("due", state({ dueMode: "shift", shift: "-2" }))).toEqual({ shift_days: -2 });
    expect(toBulkValues("due", state({ dueMode: "shift", shift: "0" }))).toBeNull();
  });
});
