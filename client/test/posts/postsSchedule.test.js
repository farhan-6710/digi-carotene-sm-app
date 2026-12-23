import { describe, expect, test } from "vitest";

import { buildMonthDays, getCalendarTitle, getPostsOfHour, moveCalendar, showsToday } from "@/utils/posts/calendarUtils";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { toListRange, toMonthDay } from "@/utils/posts/listPeriod";
import { getMonthSummary } from "@/utils/posts/monthSummary";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A Wednesday
const NOW = new Date(2026, 11, 23, 14, 0);
const post = (values) => ({ status: "scheduled", to_be_posted_date: "2026-12-23", to_be_posted_time: "10:00 AM", ...values });

test("a month is always six weeks, Monday first, with the days of the months around it", () => {
  const days = buildMonthDays(NOW).map(serializeUrlDate);
  expect(days).toHaveLength(42);
  expect(days[0]).toBe("2026-11-30");
  expect(days[41]).toBe("2027-01-10");
});

test("the title says the month, the week or the day", () => {
  expect(getCalendarTitle("month", NOW)).toBe("December 2026");
  expect(getCalendarTitle("week", NOW)).toBe("21 – 27 Dec 2026");
  expect(getCalendarTitle("week", new Date(2026, 11, 2))).toBe("30 Nov – 6 Dec 2026");
  expect(getCalendarTitle("week", new Date(2026, 11, 31))).toBe("28 Dec 2026 – 3 Jan 2027");
  expect(getCalendarTitle("day", NOW)).toBe("Wednesday, 23 Dec 2026");
});

test("the arrows move by a month, a week or a day", () => {
  expect(serializeUrlDate(moveCalendar("month", NOW, 1, NOW))).toBe("2027-01-01");
  expect(serializeUrlDate(moveCalendar("month", new Date(2027, 0, 9), -1, NOW))).toBe("2026-12-23");
  expect(serializeUrlDate(moveCalendar("week", NOW, 1, NOW))).toBe("2026-12-30");
  expect(serializeUrlDate(moveCalendar("day", NOW, -1, NOW))).toBe("2026-12-22");
});

test("a Sunday belongs to the week that began on Monday", () => {
  expect(showsToday("week", new Date(2026, 11, 27), NOW)).toBe(true);
  expect(showsToday("week", new Date(2026, 11, 20), NOW)).toBe(false);
});

test("a post stands in the hour it is planned for, or in the row without a time", () => {
  const posts = [post(), post({ to_be_posted_time: "12:30 AM" }), post({ to_be_posted_time: null })];
  expect(getPostsOfHour(posts, 10)).toEqual([posts[0]]);
  expect(getPostsOfHour(posts, 0)).toEqual([posts[1]]);
  expect(getPostsOfHour(posts, null)).toEqual([posts[2]]);
});

describe("getMonthSummary", () => {
  test("counts the posts, the posted ones and the empty days from today on", () => {
    const byDate = { "2026-12-01": [post({ status: "posted" })], "2026-12-23": [post(), post()], "2027-01-01": [post()] };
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
  expect(getLateNote(post(), NOW)).toBe("Late since 10:00\u00a0AM");
  expect(getLateNote(post({ to_be_posted_date: "2026-12-22" }), NOW)).toBe("1 day late");
  expect(getLateNote(post({ to_be_posted_date: "2026-12-01" }), NOW)).toBe("22 days late");
  expect(getLateNote(post({ status: "posted" }), NOW)).toBeNull();
  expect(wasPostedLate(post({ status: "posted", posted_date: "2026-12-23", posted_time: "10:30 AM" }))).toBe(true);
  expect(wasPostedLate(post({ status: "posted", posted_date: null, posted_time: null }))).toBe(false);
});
