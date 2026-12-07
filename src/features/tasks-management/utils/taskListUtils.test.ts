import { describe, expect, test } from "bun:test";

import { filterProjectTasks, taskMatchesProject } from "@/features/tasks-management/utils/taskListUtils";
import { makeTask } from "@/test/taskFixtures";

const view = { statusFilter: "incomplete", searchQuery: "", sort: "eta_asc" } as const;

describe("taskMatchesProject", () => {
  test("matches the column for the project kind only", () => {
    const task = makeTask({ sm_project_id: null, dev_project_id: "d1" });
    expect(taskMatchesProject(task, "dev", "d1")).toBe(true);
    expect(taskMatchesProject(task, "sm", "d1")).toBe(false);
  });
});

describe("filterProjectTasks", () => {
  test("keeps this project's open tasks, sorted by ETA", () => {
    const tasks = [
      makeTask({ id: "late", eta_date: "2026-12-20" }),
      makeTask({ id: "early", eta_date: "2026-12-05" }),
      makeTask({ id: "done", status: "completed" }),
      makeTask({ id: "other", sm_project_id: "p2" }),
    ];
    const result = filterProjectTasks(tasks, { ...view, projectKind: "sm", projectId: "p1" });
    expect(result.map((task) => task.id)).toEqual(["early", "late"]);
  });

  test("returns nothing when the search matches no field", () => {
    const result = filterProjectTasks([makeTask({})], {
      ...view,
      searchQuery: "invoice",
      projectKind: "sm",
      projectId: "p1",
    });
    expect(result).toEqual([]);
  });
});
