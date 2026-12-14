import { describe, expect, test } from "bun:test";

import { isTaskOverdue, rescheduledDue } from "@/features/tasks-management/utils/rescheduleUtils";
import { makeTask } from "@/test/taskFixtures";

const task = makeTask({ eta_date: "2026-12-10", eta_time: "11:00 AM" });
const at = (time: string) => new Date(`2026-12-14T${time}:00+05:30`);
const iso = (value: string) => new Date(`${value}:00+05:30`).toISOString();

describe("rescheduledDue", () => {
  test("keeps the time of day on the new date", () => {
    expect(rescheduledDue(task, "today", at("09:00")).due_at).toBe(iso("2026-12-14T11:00"));
    expect(rescheduledDue(task, "upcoming", at("15:00")).due_at).toBe(iso("2026-12-15T11:00"));
    expect(rescheduledDue(task, "later", at("15:00")).due_at).toBe(iso("2026-12-22T11:00"));
  });

  test("never moves into the past", () => {
    expect(rescheduledDue(task, "today", at("15:00"))).toEqual({ due_at: iso("2026-12-14T19:00"), due_has_time: false });
    expect(rescheduledDue(task, "today", at("20:00")).due_at).toBe(iso("2026-12-14T23:59"));
  });
});

describe("isTaskOverdue", () => {
  test("compares the due time with now", () => {
    expect(isTaskOverdue(task, at("09:00"))).toBe(true);
    expect(isTaskOverdue(makeTask({ eta_date: "", eta_time: "" }), at("09:00"))).toBe(false);
  });
});
