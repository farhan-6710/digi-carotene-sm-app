import { describe, expect, test } from "vitest";

import {
  formatClock,
  formatDuration,
  formatShootTime,
  hasShootStarted,
  toClock,
  toMinutes,
} from "@/utils/shoot-bookings/shootClockUtils";

// Local time, so serializeUrlDate(now) is "2026-03-10".
const NOW = new Date(2026, 2, 10, 9, 10);
const TODAY = "2026-03-10";
const TOMORROW = "2026-03-11";

describe("toMinutes / toClock", () => {
  test("convert between HH:mm and minutes after midnight", () => {
    expect(toMinutes("08:30")).toBe(510);
    expect(toClock(510)).toBe("08:30");
    expect(toClock(0)).toBe("00:00");
  });
});

describe("hasShootStarted", () => {
  test("compares the date, then the start time on today", () => {
    expect(hasShootStarted("2026-03-09", "23:00", NOW)).toBe(true);
    expect(hasShootStarted(TOMORROW, "08:00", NOW)).toBe(false);
    expect(hasShootStarted(TODAY, "09:10", NOW)).toBe(true);
    expect(hasShootStarted(TODAY, "09:30", NOW)).toBe(false);
  });
});

describe("formatters", () => {
  test("format clock and duration for display", () => {
    expect(formatClock("13:05")).toBe("1:05 PM");
    expect(formatDuration("10:00", "10:30")).toBe("30m");
    expect(formatDuration("10:00", "12:00")).toBe("2h");
    expect(formatDuration("10:00", "11:30")).toBe("1h 30m");
  });

  test("the time of a shoot breaks only between its two times", () => {
    const time = formatShootTime({ start_time: "10:00:00", end_time: "12:30:00" });
    expect(time.split(" ")).toEqual(["10:00\u00a0AM\u00a0–", "12:30\u00a0PM"]);
  });
});
