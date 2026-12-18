import { describe, expect, test } from "bun:test";

import { listDropTarget } from "@/features/tasks-management/utils/taskListDrop";

// Wednesday 16 Dec 2026, noon in India.
const now = new Date("2026-12-16T12:00:00+05:30");

describe("listDropTarget", () => {
  test("status and priority groups set that value", () => {
    expect(listDropTarget("status", "done", now)).toEqual({ kind: "status", status: "done" });
    expect(listDropTarget("priority", "high", now)).toEqual({ kind: "priority", priority: "high" });
  });

  test("due groups reschedule to their first day", () => {
    expect(listDropTarget("due", "today", now)).toEqual({ kind: "due", due: { label: "today", days: 0 } });
    expect(listDropTarget("due", "tomorrow", now)).toEqual({ kind: "due", due: { label: "tomorrow", days: 1 } });
    expect(listDropTarget("due", "next_week", now)).toEqual({ kind: "due", due: { label: "next week", days: 5 } });
    expect(listDropTarget("due", "later", now)).toEqual({ kind: "due", due: { label: "later", days: 12 } });
  });

  test("groups with no single value take no drops", () => {
    expect(listDropTarget("due", "overdue", now)).toBeNull();
    expect(listDropTarget("due", "this_week", now)).toBeNull();
    expect(listDropTarget("due", "no_date", now)).toBeNull();
    expect(listDropTarget("assignee", "Asha", now)).toBeNull();
    expect(listDropTarget("project", "Acme", now)).toBeNull();
    expect(listDropTarget("none", "all", now)).toBeNull();
  });
});
