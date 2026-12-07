import { describe, expect, test } from "bun:test";

import {
  formatClock,
  formatDuration,
  formatShootDate,
  hasShootStarted,
  toClock,
  toMinutes,
} from "@/features/shoot-bookings/utils/shootClockUtils";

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
  test("format clock, date and duration for display", () => {
    expect(formatClock("13:05")).toBe("1:05 PM");
    expect(formatShootDate("2026-03-10")).toBe("Mar 10, 2026");
    expect(formatDuration("10:00", "10:30")).toBe("30m");
    expect(formatDuration("10:00", "12:00")).toBe("2h");
    expect(formatDuration("10:00", "11:30")).toBe("1h 30m");
  });
});
