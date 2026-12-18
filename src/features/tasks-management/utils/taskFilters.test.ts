import { describe, expect, test } from "bun:test";

import { EMPTY_TASK_FILTERS, filterTasksByFilters, filterTasksByPeriod, splitList } from "@/features/tasks-management/utils/taskFilters";
import type { Task } from "@/features/tasks-management/types/types";
import { makeTask } from "@/test/taskFixtures";

// Monday 14 December 2026, 11:00 in India.
const now = new Date("2026-12-14T11:00:00+05:30");
const task = (id: string, extra: Partial<Task>) => makeTask({ id, eta_date: "2026-12-14", eta_time: "7:00 PM", status: "todo", ...extra });
const ids = (tasks: Task[]) => tasks.map((t) => t.id);
const worker = (id: string) => [{ team_member_id: id, client_id: null, team_member: null, client: null }];

describe("filterTasksByFilters", () => {
  const tasks = [
    task("a", { assignees: worker("tm-1"), priority: "high", created_by_team_member_id: "tm-9" }),
    task("b", { assignees: worker("tm-2"), priority: "low", reviewer_id: "tm-1" }),
    task("c", { eta_date: "2026-12-10", assignees: worker("tm-1") }),
  ];

  test("combines filters with AND and values inside a filter with OR", () => {
    const filters = { ...EMPTY_TASK_FILTERS, assignees: ["tm-1", "tm-2"], priorities: ["high", "low"] };
    expect(ids(filterTasksByFilters(tasks, filters, null, now))).toEqual(["a", "b"]);
  });

  test("treats me as the signed-in person", () => {
    expect(ids(filterTasksByFilters(tasks, { ...EMPTY_TASK_FILTERS, assignees: ["me"] }, "tm-1", now))).toEqual(["a", "c"]);
    expect(ids(filterTasksByFilters(tasks, { ...EMPTY_TASK_FILTERS, reviewers: ["me"] }, "tm-1", now))).toEqual(["b"]);
    expect(ids(filterTasksByFilters(tasks, { ...EMPTY_TASK_FILTERS, raisedBy: ["tm-9"] }, null, now))).toEqual(["a"]);
  });

  test("finds tasks with no reviewer", () => {
    expect(ids(filterTasksByFilters(tasks, { ...EMPTY_TASK_FILTERS, reviewers: ["none"] }, null, now))).toEqual(["a", "c"]);
  });

  test("finds overdue work but not closed tasks", () => {
    const withDone = [...tasks, task("d", { eta_date: "2026-12-01", status: "done" })];
    expect(ids(filterTasksByFilters(withDone, { ...EMPTY_TASK_FILTERS, due: "overdue" }, null, now))).toEqual(["c"]);
  });

  test("uses India calendar weeks that start on Monday", () => {
    const week = [
      task("sun", { eta_date: "2026-12-13" }),
      task("mon", { eta_date: "2026-12-14" }),
      task("sat", { eta_date: "2026-12-19" }),
      task("nextMon", { eta_date: "2026-12-21" }),
      task("none", { eta_date: "", eta_time: "" }),
    ];
    const due = (value: "this_week" | "next_week" | "tomorrow" | "no_date") =>
      ids(filterTasksByFilters(week, { ...EMPTY_TASK_FILTERS, due: value }, null, now));
    expect(due("this_week")).toEqual(["mon", "sat"]);
    expect(due("next_week")).toEqual(["nextMon"]);
    expect(due("tomorrow")).toEqual([]);
    expect(due("no_date")).toEqual(["none"]);
  });
});

describe("filterTasksByPeriod", () => {
  const tasks = [
    makeTask({ id: "before", eta_date: "2026-11-30" }),
    makeTask({ id: "first", eta_date: "2026-12-01" }),
    makeTask({ id: "last", eta_date: "2026-12-31" }),
    makeTask({ id: "after", eta_date: "2027-01-01" }),
    makeTask({ id: "undated", eta_date: "" }),
  ];

  test("keeps tasks due inside the range, ends included, and undated tasks", () => {
    const range = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 31, 23, 59) };
    expect(filterTasksByPeriod(tasks, range).map((task) => task.id)).toEqual(["first", "last", "undated"]);
  });

  test("keeps everything when no range is set", () => {
    expect(filterTasksByPeriod(tasks, null)).toEqual(tasks);
  });
});

describe("helpers", () => {
  test("splits lists", () => {
    expect(splitList("a, b,,c")).toEqual(["a", "b", "c"]);
  });
});
