import { describe, expect, test } from "vitest";

import { applyTaskFormFieldChange, emptyTaskFormValues, isFormDuePast, taskToFormValues } from "@/utils/tasks/taskFormUtils";
import { makeTask } from "./taskFixtures";

// Monday 14 December 2026, 11:00 in India.
const now = new Date("2026-12-14T11:00:00+05:30");
const withEta = (date, time) => ({
  ...taskToFormValues(makeTask({ eta_date: date, eta_time: time })),
});

describe("isFormDuePast", () => {
  test("is true for a due time that has passed", () => {
    expect(isFormDuePast(withEta("2026-12-14", "10:00 AM"), now)).toBe(true);
    expect(isFormDuePast(withEta("2026-12-10", "7:00 PM"), now)).toBe(true);
  });

  test("is false for a later due time, or when none is set", () => {
    expect(isFormDuePast(withEta("2026-12-14", "7:00 PM"), now)).toBe(false);
    expect(isFormDuePast(emptyTaskFormValues(), now)).toBe(false);
  });
});

describe("applyTaskFormFieldChange", () => {
  test("a due date without a time gets the end of the day", () => {
    const pick = (time) => applyTaskFormFieldChange(emptyTaskFormValues(), "eta", { year: 2026, month: 12, day: 20, time }).eta.time;
    expect(pick("")).toBe("7:00 PM");
    expect(pick("10:00 AM")).toBe("10:00 AM");
  });
});

describe("taskToFormValues", () => {
  test("carries the task type", () => {
    expect(taskToFormValues(makeTask({ type: "design" })).type).toBe("design");
    expect(emptyTaskFormValues().type).toBe("other");
  });
});
