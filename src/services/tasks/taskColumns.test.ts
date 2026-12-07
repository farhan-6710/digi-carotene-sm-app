import { describe, expect, test } from "bun:test";

import {
  buildAssigneeRows,
  resolveTaskProjectIds,
  toTaskUpdateColumns,
  withoutAssignees,
} from "@/services/tasks/taskColumns";

describe("resolveTaskProjectIds", () => {
  test("keeps the one trimmed project id and nulls the others", () => {
    expect(resolveTaskProjectIds({ devProjectId: " d1 " })).toEqual({
      sm_project_id: null,
      dev_project_id: "d1",
      other_project_id: null,
    });
  });

  test("throws when no project or more than one is set", () => {
    expect(() => resolveTaskProjectIds({ smProjectId: "  " })).toThrow("Select a project.");
    expect(() => resolveTaskProjectIds({ smProjectId: "s1", otherProjectId: "o1" })).toThrow(
      "A task can belong to only one project.",
    );
  });
});

describe("toTaskUpdateColumns", () => {
  test("returns only the fields present, trimmed", () => {
    expect(toTaskUpdateColumns({ title: " Fix ", description: "  ", status: "completed" })).toEqual({
      title: "Fix",
      description: null,
      status: "completed",
    });
  });

  test("mirrors the first assignees and rejects an empty assignee list", () => {
    expect(toTaskUpdateColumns({ assigneeTeamMemberIds: ["t1", "t2"], assigneeClientIds: [] })).toEqual({
      assigned_to_team_member_id: "t1",
      client_id: null,
    });
    expect(() => toTaskUpdateColumns({ assigneeTeamMemberIds: [] })).toThrow(
      "Assign the task to at least one teammate or client.",
    );
  });

  test("returns an empty object for an empty input", () => {
    expect(toTaskUpdateColumns({})).toEqual({});
  });
});

describe("withoutAssignees", () => {
  test("drops assignees and blank ids from tagged members", () => {
    expect(withoutAssignees(["a", "", "b", "c"], ["b"])).toEqual(["a", "c"]);
  });
});

describe("buildAssigneeRows", () => {
  test("builds unique team rows then client rows, skipping blanks", () => {
    expect(buildAssigneeRows("subtask_id", "s1", ["t1", "t1", ""], ["c1"])).toEqual([
      { subtask_id: "s1", team_member_id: "t1", client_id: null },
      { subtask_id: "s1", team_member_id: null, client_id: "c1" },
    ]);
  });

  test("returns no rows when there are no assignees", () => {
    expect(buildAssigneeRows("task_id", "t1", [], [])).toEqual([]);
  });
});
