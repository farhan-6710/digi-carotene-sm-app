import { describe, expect, test } from "vitest";

import {
  buildUndoSnapshot,
  bulkSummaryMessage,
  commonStatusActions,
  EMPTY_PICK_STATE,
  parseShiftDays,
  summarizeBulkResults,
  toBulkValues,
} from "@/utils/tasks/taskBulk";

const task = (id, status, assigneeId = "me") =>
  ({
    id,
    title: id,
    status,
    reviewer_id: null,
    created_by_team_member_id: "raiser",
    projects: null,
    assignees: [{ team_member_id: assigneeId, team_member: null }],
  });

const viewer = { teamMemberId: "me", managesTask: () => false };
const ids = (tasks, v = viewer) => commonStatusActions(tasks, v).map((action) => action.id);

describe("commonStatusActions", () => {
  test("keeps only actions valid for every task", () => {
    expect(ids([task("a", "todo"), task("b", "in_progress")])).toEqual(["complete", "wait_on_client", "block"]);
  });

  test("returns nothing when the statuses share no action", () => {
    expect(ids([task("a", "todo"), task("b", "done")])).toEqual([]);
  });

  test("drops actions for a task the person is not on", () => {
    expect(ids([task("a", "todo"), task("b", "todo", "other")])).toEqual([]);
  });

  test("gives who manages the tasks every action the statuses share", () => {
    expect(ids([task("a", "todo"), task("b", "todo", "other")], { teamMemberId: "me", managesTask: () => true })).toEqual([
      "start", "complete", "wait_on_client", "block", "cancel",
    ]);
  });

  test("returns nothing for an empty selection", () => {
    expect(ids([])).toEqual([]);
  });
});

describe("parseShiftDays", () => {
  test("reads signed and plain whole numbers", () => {
    expect(parseShiftDays("+3")).toBe(3);
    expect(parseShiftDays(" -2 ")).toBe(-2);
    expect(parseShiftDays("5")).toBe(5);
  });

  test("rejects zero, decimals, words and huge shifts", () => {
    for (const text of ["0", "1.5", "abc", "", "400", "-1000"]) expect(parseShiftDays(text)).toBeNull();
  });
});

const results = [
  { task_id: "a", ok: true, error: null, previous: { priority: "low" } },
  { task_id: "b", ok: false, error: "Not allowed.", previous: null },
  { task_id: "c", ok: true, error: null, previous: null },
];

describe("bulk results", () => {
  test("builds an undo snapshot from changed tasks only", () => {
    expect(buildUndoSnapshot(results)).toEqual({ a: { priority: "low" } });
  });

  test("counts done and failed", () => {
    expect(summarizeBulkResults(results)).toEqual({ done: 2, failed: [{ id: "b", error: "Not allowed." }] });
  });

  test("words the summary with task keys", () => {
    const keys = new Map([["b", "DC-4"]]);
    expect(bulkSummaryMessage(summarizeBulkResults(results), keys)).toBe("2 done, 1 failed: DC-4 (Not allowed).");
    expect(bulkSummaryMessage({ done: 3, failed: [] }, keys)).toBe("3 updated.");
  });
});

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
