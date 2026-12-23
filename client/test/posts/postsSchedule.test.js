import { describe, expect, test } from "vitest";

import { buildMonthWeeks } from "@/utils/posts/calendarUtils";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { toListRange, toMonthDay } from "@/utils/posts/listPeriod";
import { getMonthSummary } from "@/utils/posts/monthSummary";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A Wednesday
const NOW = new Date(2026, 11, 23, 14, 0);
const post = (values) => ({ status: "scheduled", to_be_posted_date: "2026-12-23", to_be_posted_time: "10:00 AM", ...values });

test("a month starts on its weekday, Monday first, and days of other months are empty", () => {
  const weeks = buildMonthWeeks(2026, 12);
  expect(weeks).toHaveLength(5);
  expect(weeks[0][0]).toBeNull();
  expect(weeks[0][1].getDate()).toBe(1);
  expect(weeks[4].filter(Boolean)).toHaveLength(4);
});

describe("getMonthSummary", () => {
  test("counts the posts, the posted ones and the empty days from today on", () => {
    const byDate = { "2026-12-01": [post({ status: "posted" })], "2026-12-23": [post(), post()] };
    expect(getMonthSummary(2026, 12, byDate, NOW)).toBe("3 posts · 1 posted · 8 days ahead without a post");
  });

  test("a month that is over has no days ahead", () => {
    expect(getMonthSummary(2026, 11, {}, NOW)).toBe("0 posts · 0 posted");
  });
});

test("this week and next week go from Monday to Sunday", () => {
  const days = (period) => Object.values(toListRange({ mode: "period", period }, NOW)).map(serializeUrlDate);
  expect(days("this_week")).toEqual(["2026-12-21", "2026-12-27"]);
  expect(days("next_week")).toEqual(["2026-12-28", "2027-01-03"]);
});

test("a month opens on today, or on its first day", () => {
  expect(toMonthDay(2026, 12, NOW)).toBe(NOW);
  expect(serializeUrlDate(toMonthDay(2027, 1, NOW))).toBe("2027-01-01");
});

test("says how late a post is, and which one went out too late", () => {
  expect(getLateNote(post(), NOW)).toBe("Late since 10:00 AM");
  expect(getLateNote(post({ to_be_posted_date: "2026-12-22" }), NOW)).toBe("1 day late");
  expect(getLateNote(post({ to_be_posted_date: "2026-12-01" }), NOW)).toBe("22 days late");
  expect(getLateNote(post({ status: "posted" }), NOW)).toBeNull();
  expect(wasPostedLate(post({ status: "posted", posted_date: "2026-12-23", posted_time: "10:30 AM" }))).toBe(true);
  expect(wasPostedLate(post({ status: "posted", posted_date: null, posted_time: null }))).toBe(false);
});
