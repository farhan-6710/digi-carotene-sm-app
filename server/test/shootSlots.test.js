import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { findSlotProblem, getBookableDays, hasShootStarted } from "../lib/shootSlots";

const TODAY = "2026-03-10";
const TOMORROW = "2026-03-11";

// 9:10 in the morning in India. The server's own clock says 3:40
beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T03:40:00Z") }));
afterEach(() => vi.useRealTimers());

describe("getBookableDays", () => {
  test("runs from today through the last bookable day", () => {
    expect(getBookableDays()).toEqual({ first: TODAY, last: "2026-05-08" });
  });

  test("today is the day in India, also when the server is still on the day before", () => {
    vi.setSystemTime(new Date("2026-03-10T19:00:00Z"));
    expect(getBookableDays().first).toBe(TOMORROW);
  });
});

test("hasShootStarted compares the date, then the start time on today", () => {
  expect(hasShootStarted("2026-03-09", "23:00")).toBe(true);
  expect(hasShootStarted(TOMORROW, "08:00")).toBe(false);
  expect(hasShootStarted(TODAY, "09:10")).toBe(true);
  expect(hasShootStarted(TODAY, "09:30")).toBe(false);
});

describe("findSlotProblem", () => {
  const TAKEN_START = "That start time is no longer available.";
  const TAKEN_END = "That end time overlaps another booking.";
  const find = (date, start, end, busy = []) => findSlotProblem({ date, start, end }, busy);

  test("rejects dates outside the range", () => {
    for (const date of ["2026-03-09", "2026-05-09", "soon"]) {
      expect(find(date, "10:00", "11:00")).toBe("That date can't be booked.");
    }
  });

  test("rejects a start time that is taken, over, outside the day or not on the half hour", () => {
    const busy = [{ date: TOMORROW, start: "10:00", end: "11:00" }];
    for (const start of ["09:30", "10:00", "11:00"]) expect(find(TOMORROW, start, "12:00", busy)).toBe(TAKEN_START);
    expect(find(TODAY, "09:00", "10:00")).toBe(TAKEN_START);
    for (const start of ["07:30", "22:00", "10:10", "ten"]) expect(find(TOMORROW, start, "22:00")).toBe(TAKEN_START);
  });

  test("rejects an end time that runs into the next booking, the night, or itself", () => {
    const busy = [{ date: TOMORROW, start: "12:00", end: "13:00" }];
    expect(find(TOMORROW, "10:00", "12:00", busy)).toBe(TAKEN_END);
    expect(find(TOMORROW, "21:00", "22:30")).toBe(TAKEN_END);
    expect(find(TOMORROW, "10:00", "10:00")).toBe(TAKEN_END);
  });

  test("returns null for a free slot, with travel time around the others", () => {
    const busy = [{ date: TOMORROW, start: "12:00", end: "13:00" }];
    expect(find(TOMORROW, "10:00", "11:30", busy)).toBeNull();
    expect(find(TOMORROW, "13:30", "14:00", busy)).toBeNull();
    expect(find(TODAY, "12:00", "13:00", busy)).toBeNull();
  });
});
