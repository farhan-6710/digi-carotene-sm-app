import { describe, expect, test } from "bun:test";

import { buildPickPayload, EMPTY_PICK_STATE } from "@/features/tasks-management/utils/taskBulkPayload";

const state = (patch: Partial<typeof EMPTY_PICK_STATE>) => ({ ...EMPTY_PICK_STATE, ...patch });

describe("buildPickPayload", () => {
  test("needs a person for reviewer and assignee", () => {
    expect(buildPickPayload("reviewer", state({}))).toBeNull();
    expect(buildPickPayload("reviewer", state({ personId: "p1" }))).toEqual({ reviewer_id: "p1" });
    expect(buildPickPayload("assignee", state({ personId: "p1", assignMode: "add" }))).toEqual({
      team_member_id: "p1", mode: "add",
    });
  });

  test("splits a project key into kind and id", () => {
    expect(buildPickPayload("project", state({ projectKey: "dev:abc" }))).toEqual({ kind: "dev", project_id: "abc" });
    expect(buildPickPayload("project", state({ projectKey: "nope" }))).toBeNull();
  });

  test("sets a due date at the end of the IST day", () => {
    expect(buildPickPayload("due", state({ date: "2026-12-20" }))).toEqual({
      due_at: "2026-12-20T13:30:00.000Z", due_has_time: false,
    });
    expect(buildPickPayload("due", state({ date: "20/12/2026" }))).toBeNull();
  });

  test("shifts the due date by whole days", () => {
    expect(buildPickPayload("due", state({ dueMode: "shift", shift: "-2" }))).toEqual({ shift_days: -2 });
    expect(buildPickPayload("due", state({ dueMode: "shift", shift: "0" }))).toBeNull();
  });
});
