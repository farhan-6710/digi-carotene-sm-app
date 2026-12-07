import { describe, expect, test } from "bun:test";

import { getShootSlotError, isDateBookable } from "@/features/shoot-bookings/utils/shootSlotChecks";

// Local time, so today is "2026-03-10".
const NOW = new Date(2026, 2, 10, 9, 10);
const TOMORROW = "2026-03-11";

describe("isDateBookable", () => {
  test("is false outside the bookable range", () => {
    expect(isDateBookable("2026-03-09", [], NOW)).toBe(false);
    expect(isDateBookable("2026-05-09", [], NOW)).toBe(false);
  });

  test("is true when at least one start time is free", () => {
    expect(isDateBookable(TOMORROW, [], NOW)).toBe(true);
  });

  test("is false when the whole day is taken", () => {
    const busy = [{ date: TOMORROW, start: "08:00", end: "22:00" }];
    expect(isDateBookable(TOMORROW, busy, NOW)).toBe(false);
  });
});

describe("getShootSlotError", () => {
  test("asks for missing fields first", () => {
    const error = getShootSlotError({ date: TOMORROW, start: "", end: "" }, [], NOW);
    expect(error).toBe("Pick a date, start time and end time.");
  });

  test("rejects dates outside the range", () => {
    const error = getShootSlotError({ date: "2026-03-09", start: "10:00", end: "11:00" }, [], NOW);
    expect(error).toBe("That date can't be booked.");
  });

  test("rejects a start time that is taken", () => {
    const busy = [{ date: TOMORROW, start: "10:00", end: "11:00" }];
    const error = getShootSlotError({ date: TOMORROW, start: "10:00", end: "10:30" }, busy, NOW);
    expect(error).toBe("That start time is no longer available.");
  });

  test("rejects an end time that runs into the next booking", () => {
    const busy = [{ date: TOMORROW, start: "12:00", end: "13:00" }];
    const error = getShootSlotError({ date: TOMORROW, start: "10:00", end: "12:00" }, busy, NOW);
    expect(error).toBe("That end time overlaps another booking.");
  });

  test("returns null for a free slot", () => {
    expect(getShootSlotError({ date: TOMORROW, start: "10:00", end: "11:00" }, [], NOW)).toBeNull();
  });
});
