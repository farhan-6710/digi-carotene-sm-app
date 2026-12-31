import { describe, expect, test } from "vitest";

import { filterProjectTasks } from "@/utils/tasks/taskLists";
import { makeTask } from "./taskFixtures";

const view = { statusFilter: "incomplete", searchQuery: "", sort: "eta_asc" };

describe("filterProjectTasks", () => {
  test("keeps the open tasks of the project, sorted by ETA", () => {
    const tasks = [
      makeTask({ id: "late", eta_date: "2026-12-20" }),
      makeTask({ id: "early", eta_date: "2026-12-05" }),
      makeTask({ id: "done", status: "done" }),
    ];
    const result = filterProjectTasks(tasks, view);
    expect(result.map((task) => task.id)).toEqual(["early", "late"]);
  });

  test("returns nothing when the search matches no field", () => {
    const result = filterProjectTasks([makeTask({})], { ...view, searchQuery: "invoice" });
    expect(result).toEqual([]);
  });
});
