import { describe, expect, test } from "bun:test";

import { bumpScheduleDay, isDraftReady, seedValuesFromDate } from "@/features/posts-management/utils/postDraftDayUtils";

describe("bumpScheduleDay", () => {
  test("moves to the next day across a month end and keeps the time", () => {
    const values = { ...seedValuesFromDate(new Date(2026, 0, 31)), toBePostedOn: { year: 2026, month: 1, day: 31, time: "9:00 AM" } };
    expect(bumpScheduleDay(values).toBePostedOn).toEqual({ year: 2026, month: 2, day: 1, time: "9:00 AM" });
  });

  test("clears the posted date", () => {
    const values = { ...seedValuesFromDate(new Date(2026, 0, 5)), postedOn: { year: 2026, month: 1, day: 5, time: "9:00 AM" } };
    expect(bumpScheduleDay(values).postedOn).toBeNull();
  });
});

describe("isDraftReady", () => {
  test("needs a project and a scheduled time", () => {
    const seeded = seedValuesFromDate(new Date(2026, 0, 5), { projectId: "p1", projectName: "Acme" });
    expect(isDraftReady(seeded)).toBe(true);
    expect(isDraftReady({ ...seeded, projectId: " " })).toBe(false);
  });
});
