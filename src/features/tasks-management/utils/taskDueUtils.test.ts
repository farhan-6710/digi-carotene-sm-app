import { describe, expect, test } from "bun:test";

import { fromTaskDueAt, toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";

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
