import { describe, expect, test } from "vitest";

import { daysUntil, fromTaskDueAt, isTaskOverdue, rescheduledDue, toTaskDueColumns } from "@/utils/tasks/taskDue";
import { makeTask } from "./taskFixtures";

const task = makeTask({ eta_date: "2026-12-10", eta_time: "11:00 AM" });
const at = (time) => new Date(`2026-12-14T${time}:00+05:30`);
const iso = (value) => new Date(`${value}:00+05:30`).toISOString();

describe("toTaskDueColumns", () => {
  test("reads the date and time as IST", () => {
    expect(toTaskDueColumns("2026-12-20", "5:00 PM")).toEqual({
      due_at: "2026-12-20T11:30:00.000Z",
      due_has_time: true,
    });
  });

  test("treats 7:00 PM as end of day", () => {
    expect(toTaskDueColumns("2026-12-20", "7:00 PM").due_has_time).toBe(false);
  });

  test("throws on a time it cannot read", () => {
    expect(() => toTaskDueColumns("2026-12-20", "17:00")).toThrow("valid due time");
  });
});

describe("fromTaskDueAt", () => {
  test("returns the IST date and time label", () => {
    expect(fromTaskDueAt("2026-12-20T11:30:00+00:00")).toEqual({ eta_date: "2026-12-20", eta_time: "5:00 PM" });
  });

  test("uses the IST day when UTC is still on the previous one", () => {
    expect(fromTaskDueAt("2026-12-19T18:30:00Z")).toEqual({ eta_date: "2026-12-20", eta_time: "12:00 AM" });
  });
});

describe("rescheduledDue", () => {
  test("keeps the time of day on the new date", () => {
    expect(rescheduledDue(task, 0, at("09:00")).due_at).toBe(iso("2026-12-14T11:00"));
    expect(rescheduledDue(task, 1, at("15:00")).due_at).toBe(iso("2026-12-15T11:00"));
    expect(rescheduledDue(task, 8, at("15:00")).due_at).toBe(iso("2026-12-22T11:00"));
  });

  test("never moves into the past", () => {
    expect(rescheduledDue(task, 0, at("15:00"))).toEqual({ due_at: iso("2026-12-14T19:00"), due_has_time: false });
    expect(rescheduledDue(task, 0, at("20:00")).due_at).toBe(iso("2026-12-14T23:59"));
  });
});

describe("isTaskOverdue", () => {
  test("compares the due time with now", () => {
    expect(isTaskOverdue(task, at("09:00"))).toBe(true);
    expect(isTaskOverdue(makeTask({ eta_date: "", eta_time: "" }), at("09:00"))).toBe(false);
  });
});

describe("daysUntil", () => {
  test("counts days in India, whatever the time", () => {
    expect(daysUntil("2026-12-14", at("23:30"))).toBe(0);
    expect(daysUntil("2026-12-16", at("00:30"))).toBe(2);
    expect(daysUntil("2026-12-10", at("09:00"))).toBe(-4);
  });
});
