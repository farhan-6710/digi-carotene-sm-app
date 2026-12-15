import { describe, expect, test } from "bun:test";

import type { TaskBulkResult } from "@/features/tasks-management/types/taskBulk";
import type { Task, TaskStatus } from "@/features/tasks-management/types/types";
import {
  buildUndoSnapshot,
  bulkSummaryMessage,
  commonStatusActions,
  parseShiftDays,
  summarizeBulkResults,
} from "@/features/tasks-management/utils/taskBulk";

const task = (id: string, status: TaskStatus, assigneeId = "me"): Task =>
  ({
    id,
    title: id,
    status,
    reviewer_id: null,
    created_by_team_member_id: "raiser",
    projects: null,
    assignees: [{ team_member_id: assigneeId, client_id: null, team_member: null, client: null }],
  }) as unknown as Task;

const viewer = { teamMemberId: "me", isAdminOrManager: false };
const ids = (tasks: Task[], v = viewer) => commonStatusActions(tasks, v).map((action) => action.id);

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

  test("gives managers every action the statuses share", () => {
    expect(ids([task("a", "todo"), task("b", "todo", "other")], { teamMemberId: "me", isAdminOrManager: true })).toEqual([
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

const results: TaskBulkResult[] = [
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
