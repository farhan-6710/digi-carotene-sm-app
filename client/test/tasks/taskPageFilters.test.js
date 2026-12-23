import { describe, expect, test } from "vitest";

import { countTaskFilters, getLateTasksOutsideDates, matchTasks } from "@/utils/tasks/taskPageFilters";
import { EMPTY_TASK_FILTERS, makeTask } from "./taskFixtures";

// Monday 14 December 2026, 11:00 in India
const now = new Date("2026-12-14T11:00:00+05:30");
const december = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) };
const list = {
  view: "list", tab: "all", sort: "eta_asc", statusFilter: "incomplete", clientFilter: "all", projectFilter: "all",
  searchQuery: "", range: null, advancedFilters: EMPTY_TASK_FILTERS,
};
const tasks = [
  makeTask({ id: "late in November", eta_date: "2026-11-20", eta_time: "7:00 PM" }),
  makeTask({ id: "late in December", eta_date: "2026-12-10", eta_time: "7:00 PM" }),
  makeTask({ id: "done in November", eta_date: "2026-11-21", eta_time: "7:00 PM", status: "done" }),
  makeTask({ id: "next week", eta_date: "2026-12-22", eta_time: "7:00 PM" }),
];
const ids = (found) => found.map((task) => task.id);

describe("matchTasks", () => {
  test("shows the open tasks of all dates at first, the latest one on top", () => {
    expect(ids(matchTasks(tasks, list, "m1", now))).toEqual(["late in November", "late in December", "next week"]);
  });

  test("shows every status on the board", () => {
    expect(matchTasks(tasks, { ...list, view: "board" }, "m1", now)).toHaveLength(4);
  });
});

describe("getLateTasksOutsideDates", () => {
  test("finds the open late tasks that only the dates hide", () => {
    expect(ids(getLateTasksOutsideDates(tasks, { ...list, range: december }, "m1", now))).toEqual(["late in November"]);
  });

  test("leaves out what another filter hides too", () => {
    const filtered = { ...list, range: december, searchQuery: "something else" };
    expect(getLateTasksOutsideDates(tasks, filtered, "m1", now)).toEqual([]);
  });

  test("finds nothing when all dates show", () => {
    expect(getLateTasksOutsideDates(tasks, list, "m1", now)).toEqual([]);
  });
});

describe("countTaskFilters", () => {
  test("is 0 at first", () => {
    expect(countTaskFilters(list)).toBe(0);
  });

  test("counts each filter once, and the status not on the board", () => {
    const filtered = { ...list, statusFilter: "done", range: december, advancedFilters: { ...EMPTY_TASK_FILTERS, priorities: ["high", "low"] } };
    expect(countTaskFilters(filtered)).toBe(3);
    expect(countTaskFilters({ ...filtered, view: "board" })).toBe(2);
  });
});
