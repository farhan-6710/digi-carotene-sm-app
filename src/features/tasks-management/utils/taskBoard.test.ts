import { describe, expect, test } from "bun:test";

import { dropOnColumn, groupTasksByStatus } from "@/features/tasks-management/utils/taskBoard";
import { makeTask } from "@/test/taskFixtures";

const worker = [{ team_member_id: "tm-1", client_id: null, team_member: null, client: null }];
const assignee = { teamMemberId: "tm-1", isManager: false };

describe("groupTasksByStatus", () => {
  test("has a column for every status, empty or not", () => {
    const groups = groupTasksByStatus([makeTask({ id: "a", status: "blocked" })]);
    expect(groups.size).toBe(7);
    expect(groups.get("blocked")?.map((task) => task.id)).toEqual(["a"]);
    expect(groups.get("done")).toEqual([]);
  });
});

describe("dropOnColumn", () => {
  test("ignores a drop on the same column", () => {
    expect(dropOnColumn(makeTask({ status: "todo", assignees: worker }), "todo", assignee)).toEqual({ kind: "same" });
  });

  test("runs the action that ends in that column", () => {
    const drop = dropOnColumn(makeTask({ status: "todo", assignees: worker }), "in_progress", assignee);
    expect(drop.kind === "action" && drop.action.id).toBe("start");
  });

  test("asks for a reviewer when moving to review", () => {
    const drop = dropOnColumn(makeTask({ status: "in_progress", assignees: worker }), "in_review", assignee);
    expect(drop.kind === "action" && drop.action.input).toBe("reviewer");
  });

  test("blocks a move nobody can make", () => {
    expect(dropOnColumn(makeTask({ status: "todo", assignees: worker }), "done", { ...assignee, teamMemberId: "tm-9" })).toEqual({ kind: "blocked" });
    expect(dropOnColumn(makeTask({ status: "in_progress", assignees: worker }), "todo", assignee)).toEqual({ kind: "blocked" });
  });

  test("an assignee cannot skip the reviewer", () => {
    const task = makeTask({ status: "in_progress", assignees: worker, reviewer_id: "tm-2" });
    expect(dropOnColumn(task, "done", assignee)).toEqual({ kind: "blocked" });
    expect(dropOnColumn(task, "done", { teamMemberId: "x", isManager: true }).kind).toBe("action");
  });
});
