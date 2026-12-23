import {
  addDays,
  addWeeks,
  eachDayOfInterval,
  format,
  isSameDay,
  isSameMonth,
  isSameWeek,
  isSameYear,
  startOfMonth,
  startOfWeek,
} from "date-fns";

import { toMonthDay } from "@/utils/posts/listPeriod";
import { parseDateTime } from "@/utils/posts/postDelayUtils";

const MONDAY_FIRST = { weekStartsOn: 1 };
const DAYS_SHOWN = 42;

// The six weeks around a month, Monday first. Always six, so the calendar never changes its height
export function buildMonthDays(date) {
  const firstDay = startOfWeek(startOfMonth(date), MONDAY_FIRST);
  return eachDayOfInterval({ start: firstDay, end: addDays(firstDay, DAYS_SHOWN - 1) });
}

// The seven days of the week around a date
export function buildWeekDays(date) {
  const firstDay = startOfWeek(date, MONDAY_FIRST);
  return eachDayOfInterval({ start: firstDay, end: addDays(firstDay, 6) });
}

// What the calendar shows: "December 2026", "21 – 27 Dec 2026" or "Wednesday, 23 Dec 2026"
export function getCalendarTitle(view, date) {
  if (view === "month") return format(date, "MMMM yyyy");
  if (view === "day") return format(date, "EEEE, d MMM yyyy");

  const days = buildWeekDays(date);
  const start = days[0];
  const end = days[6];
  let startFormat = "d MMM yyyy";
  if (isSameYear(start, end)) startFormat = "d MMM";
  if (isSameMonth(start, end)) startFormat = "d";
  return `${format(start, startFormat)} – ${format(end, "d MMM yyyy")}`;
}

// The day that is chosen after an arrow. step: 1 for the next month, week or day, -1 for the one before
export function moveCalendar(view, date, step, now = new Date()) {
  if (view === "day") return addDays(date, step);
  if (view === "week") return addWeeks(date, step);
  return toMonthDay(date.getFullYear(), date.getMonth() + 1 + step, now);
}

// True when today is on the screen
export function showsToday(view, date, now = new Date()) {
  if (view === "day") return isSameDay(date, now);
  if (view === "week") return isSameWeek(date, now, MONDAY_FIRST);
  return isSameMonth(date, now);
}

// The posts of a day that are planned in this hour, 0 to 23. hour null: the posts without a time
export const getPostsOfHour = (posts, hour) =>
  posts.filter((post) => (parseDateTime(post.to_be_posted_date, post.to_be_posted_time ?? "")?.getHours() ?? null) === hour);
