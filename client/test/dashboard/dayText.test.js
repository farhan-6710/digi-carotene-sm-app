import { describe, expect, test } from "vitest";

import { dayText, daysFromToday, lateText } from "@/utils/dashboard/dayText";
import { isPostLate } from "@/utils/dashboard/isPostLate";

const NOW = new Date(2026, 11, 23, 14, 0);

describe("a day in words", () => {
  test("yesterday, today and tomorrow by name, other days by date", () => {
    expect(["2026-12-22", "2026-12-23", "2026-12-24", "2026-12-26"].map((day) => dayText(day, NOW))).toEqual([
      "yesterday", "today", "tomorrow", "Dec 26",
    ]);
    expect(daysFromToday("2027-01-01", NOW)).toBe(9);
  });

  test("late since a day, and for today since the time", () => {
    expect(lateText("2026-12-22", "7:00 PM", NOW)).toBe("Late since yesterday");
    expect(lateText("2026-12-23", "11:00 AM", NOW)).toBe("Late since 11:00\u00a0AM");
  });
});

describe("a late post", () => {
  const post = (day, time, status = "scheduled") => ({ status, to_be_posted_date: day, to_be_posted_time: time });

  test("is late from its planned time on, until it is posted", () => {
    expect(isPostLate(post("2026-12-23", "1:30 PM"), NOW)).toBe(true);
    expect(isPostLate(post("2026-12-23", "6:00 PM"), NOW)).toBe(false);
    expect(isPostLate(post("2026-12-22", "6:00 PM", "posted"), NOW)).toBe(false);
  });

  test("without a time it is late from the next day", () => {
    expect(isPostLate(post("2026-12-23", null), NOW)).toBe(false);
    expect(isPostLate(post("2026-12-22", null), NOW)).toBe(true);
  });
});
