import { describe, expect, test } from "bun:test";

import type { Task } from "@/features/tasks-management/types/types";
import { buildMyTaskSections } from "@/features/tasks-management/utils/myTaskSections";
import { makeTask } from "@/test/taskFixtures";

const me = "me";
const mine = (id: string, eta_date: string, eta_time: string, extra: Partial<Task> = {}): Task =>
  makeTask({
    id,
    eta_date,
    eta_time,
    status: "todo",
    assignees: [{ team_member_id: me, client_id: null, team_member: null, client: null }],
    ...extra,
  });

const group = (tasks: Task[], now: string) =>
  buildMyTaskSections(tasks, me, new Date(now))
    .filter((s) => s.tasks.length > 0)
    .map((s) => [s.id, s.tasks.map((t) => t.id)]);

describe("buildMyTaskSections", () => {
  test("groups by India date just before midnight", () => {
    const tasks = [
      mine("late", "2026-12-14", "7:00 PM"),
      mine("tonight", "2026-12-14", "11:59 PM"),
      mine("week", "2026-12-21", "7:00 PM"),
      mine("after", "2026-12-22", "7:00 PM"),
    ];
    expect(group(tasks, "2026-12-14T23:58:00+05:30")).toEqual([
      ["overdue", ["late"]],
      ["today", ["tonight"]],
      ["upcoming", ["week"]],
      ["later", ["after"]],
    ]);
  });

  test("moves to the new day at India midnight", () => {
    const tasks = [mine("next", "2026-12-15", "7:00 PM")];
    expect(group(tasks, "2026-12-14T23:59:00+05:30")[0][0]).toBe("upcoming");
    expect(group(tasks, "2026-12-15T00:00:00+05:30")[0][0]).toBe("today");
  });

  test("separates waiting work and review requests, and skips closed or unrelated tasks", () => {
    const tasks = [
      mine("blocked", "2026-12-14", "7:00 PM", { status: "blocked" }),
      mine("review", "2026-12-14", "7:00 PM", { status: "in_review", reviewer_id: me, assignees: [] }),
      mine("done", "2026-12-14", "7:00 PM", { status: "done" }),
      mine("other", "2026-12-14", "7:00 PM", { assignees: [] }),
      mine("undated", "", ""),
    ];
    expect(group(tasks, "2026-12-14T09:00:00+05:30")).toEqual([
      ["none", ["undated"]],
      ["waiting", ["blocked"]],
      ["review", ["review"]],
    ]);
  });
});
