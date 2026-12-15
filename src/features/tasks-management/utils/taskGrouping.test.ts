import { describe, expect, test } from "bun:test";

import { dueBucket, groupTasks } from "@/features/tasks-management/utils/taskGrouping";
import { taskGridStyle, withTitleColumn } from "@/features/tasks-management/utils/taskListLayout";
import type { Task } from "@/features/tasks-management/types/types";
import { makeTask } from "@/test/taskFixtures";

// Monday 14 December 2026, 11:00 in India.
const now = new Date("2026-12-14T11:00:00+05:30");
const task = (id: string, extra: Partial<Task>) => makeTask({ id, eta_date: "2026-12-14", eta_time: "7:00 PM", status: "todo", ...extra });
const person = (name: string) => [{ team_member_id: name, client_id: null, team_member: { id: name, member_name: name }, client: null }];
const shape = (tasks: Task[], by: Parameters<typeof groupTasks>[1]) =>
  groupTasks(tasks, by, now).map((group) => `${group.label}:${group.tasks.map((t) => t.id).join("")}`);

describe("groupTasks", () => {
  test("groups by status in lifecycle order and skips empty groups", () => {
    const tasks = [task("a", { status: "done" }), task("b", { status: "todo" }), task("c", { status: "todo" })];
    expect(shape(tasks, "status")).toEqual(["To do:bc", "Done:a"]);
  });

  test("lists high priority first", () => {
    const tasks = [task("a", { priority: "low" }), task("b", { priority: "high" })];
    expect(shape(tasks, "priority")).toEqual(["High:b", "Low:a"]);
  });

  test("groups by first assignee, A to Z, unassigned last", () => {
    const tasks = [task("a", {}), task("b", { assignees: person("Zed") }), task("c", { assignees: [...person("Asha"), ...person("Zed")] })];
    expect(shape(tasks, "assignee")).toEqual(["Asha:c", "Zed:b", "Unassigned:a"]);
  });

  test("groups by project with the unassigned bucket last", () => {
    const tasks = [task("a", { projects: null }), task("b", { projects: { project_name: "Acme" } as Task["projects"] })];
    expect(shape(tasks, "project")).toEqual(["Acme:b", "No project:a"]);
  });

  test("returns one unlabeled group when not grouping", () => {
    expect(shape([task("a", {}), task("b", {})], "none")).toEqual([":ab"]);
  });
});

describe("dueBucket", () => {
  test("splits tasks by India calendar day and Monday week", () => {
    const bucket = (eta_date: string, extra: Partial<Task> = {}) => dueBucket(task("x", { eta_date, ...extra }), now);
    expect(bucket("2026-12-10")).toBe("overdue");
    expect(bucket("2026-12-14")).toBe("today");
    expect(bucket("2026-12-15")).toBe("tomorrow");
    expect(bucket("2026-12-18")).toBe("this_week");
    expect(bucket("2026-12-21")).toBe("next_week");
    expect(bucket("2027-01-30")).toBe("later");
    expect(bucket("2026-12-10", { status: "done" })).toBe("earlier");
    expect(bucket("", { eta_time: "" })).toBe("no_date");
  });
});

describe("layout", () => {
  test("keeps Title and the chooser order", () => {
    expect(withTitleColumn(["status", "key"])).toEqual(["key", "title", "status"]);
  });

  test("builds grid tracks with select and actions", () => {
    const style = taskGridStyle(["title", "status"], true);
    expect(String(style.gridTemplateColumns).split(" ").length).toBe(4);
  });
});
