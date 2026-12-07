import { describe, expect, test } from "bun:test";

import {
  busyWithout,
  getBookableRange,
  getEndOptions,
  getStartOptions,
} from "@/features/shoot-bookings/utils/shootSlotUtils";

// Local time, so serializeUrlDate(now) is "2026-03-10".
const NOW = new Date(2026, 2, 10, 9, 10);
const TODAY = "2026-03-10";
const TOMORROW = "2026-03-11";

describe("getBookableRange", () => {
  test("runs from today through the last bookable day", () => {
    expect(getBookableRange(NOW)).toEqual({ first: TODAY, last: "2026-05-08" });
  });
});

describe("getStartOptions", () => {
  test("lists every step from opening until the last start that fits", () => {
    const options = getStartOptions(TOMORROW, [], NOW);
    expect(options[0]).toBe("08:00");
    expect(options.at(-1)).toBe("21:30");
    expect(options).toHaveLength(28);
  });

  test("today starts at the next step after now", () => {
    expect(getStartOptions(TODAY, [], NOW)[0]).toBe("09:30");
  });

  test("returns nothing for a past date", () => {
    expect(getStartOptions("2026-03-09", [], NOW)).toEqual([]);
  });

  test("skips times that would overlap a booking or its travel buffer", () => {
    const busy = [{ date: TOMORROW, start: "10:00", end: "11:00" }];
    const options = getStartOptions(TOMORROW, busy, NOW);
    expect(options).toContain("09:00");
    expect(options).not.toContain("09:30");
    expect(options).not.toContain("11:00");
    expect(options).toContain("11:30");
  });

  test("ignores bookings on other days", () => {
    const busy = [{ date: TODAY, start: "10:00", end: "11:00" }];
    expect(getStartOptions(TOMORROW, busy, NOW)).toContain("10:00");
  });
});

describe("getEndOptions", () => {
  test("returns nothing without a start", () => {
    expect(getEndOptions(TOMORROW, "", [])).toEqual([]);
  });

  test("runs from start plus the minimum to closing time", () => {
    const options = getEndOptions(TOMORROW, "21:00", []);
    expect(options).toEqual(["21:30", "22:00"]);
  });

  test("stops early enough to leave travel time before the next booking", () => {
    const busy = [{ date: TOMORROW, start: "12:00", end: "13:00" }];
    expect(getEndOptions(TOMORROW, "10:00", busy)).toEqual(["10:30", "11:00", "11:30"]);
  });
});

describe("busyWithout", () => {
  test("drops only the matching slot", () => {
    const own = { date: TOMORROW, start: "10:00", end: "11:00" };
    const other = { date: TOMORROW, start: "14:00", end: "15:00" };
    expect(busyWithout([own, other], own)).toEqual([other]);
  });
});
