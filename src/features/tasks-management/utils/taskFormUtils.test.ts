import { describe, expect, test } from "bun:test";

import { emptyTaskFormValues, isFormDuePast, taskToFormValues } from "@/features/tasks-management/utils/taskFormUtils";
import { makeTask } from "@/test/taskFixtures";

// Monday 14 December 2026, 11:00 in India.
const now = new Date("2026-12-14T11:00:00+05:30");
const withEta = (date: string, time: string) => ({
  ...taskToFormValues(makeTask({ eta_date: date, eta_time: time })),
});

describe("isFormDuePast", () => {
  test("is true for an ETA that has passed", () => {
    expect(isFormDuePast(withEta("2026-12-14", "10:00 AM"), now)).toBe(true);
    expect(isFormDuePast(withEta("2026-12-10", "7:00 PM"), now)).toBe(true);
  });

  test("is false for a later ETA, or when none is set", () => {
    expect(isFormDuePast(withEta("2026-12-14", "7:00 PM"), now)).toBe(false);
    expect(isFormDuePast(emptyTaskFormValues(), now)).toBe(false);
  });
});

describe("taskToFormValues", () => {
  test("carries the task type", () => {
    expect(taskToFormValues(makeTask({ type: "design" })).type).toBe("design");
    expect(emptyTaskFormValues().type).toBe("other");
  });
});
