import { describe, expect, test } from "vitest";

import { filterProjectTasks, filterWorkPanelTasks, taskMatchesProject } from "@/utils/tasks/taskListUtils";
import { makeTask } from "./taskFixtures";

const view = { statusFilter: "incomplete", searchQuery: "", sort: "eta_asc" };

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
      makeTask({ id: "done", status: "done" }),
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

describe("filterWorkPanelTasks", () => {
  const all = { tab: "all", teamMemberId: "me", searchQuery: "" };

  test("shows only open tasks", () => {
    const tasks = [makeTask({ id: "open" }), makeTask({ id: "done", status: "done" })];
    expect(filterWorkPanelTasks(tasks, all).map((task) => task.id)).toEqual(["open"]);
  });

  test("searches the title and the project", () => {
    const tasks = [makeTask({ id: "a", title: "Menu design" }), makeTask({ id: "b", title: "Caption" })];
    expect(filterWorkPanelTasks(tasks, { ...all, searchQuery: "menu" }).map((task) => task.id)).toEqual(["a"]);
  });
});
