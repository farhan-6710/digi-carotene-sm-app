import {
  addDays,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  isSameWeek,
  isSameYear,
  startOfMonth,
  startOfWeek,
} from "date-fns";

import { parseDateTime } from "@/utils/posts/postDelayUtils";
import { comparePostTimes } from "@/utils/posts/postTimeUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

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

// The day that stands for a month in the address: today in this month, else the first
export function toMonthDay(year, month, now = new Date()) {
  const firstDay = new Date(year, month - 1, 1);
  const isThisMonth = firstDay.getFullYear() === now.getFullYear() && firstDay.getMonth() === now.getMonth();
  return isThisMonth ? now : firstDay;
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

// The posts of each day, earliest first: { "2026-12-31": [post, post] }
export function groupPostsByDate(posts) {
  const inOrder = [...posts].sort((a, b) => comparePostTimes(a.to_be_posted_time, b.to_be_posted_time));
  const postsByDate = {};
  for (const post of inOrder) {
    postsByDate[post.to_be_posted_date] ??= [];
    postsByDate[post.to_be_posted_date].push(post);
  }
  return postsByDate;
}

// The posts of a day that are planned in this hour, 0 to 23. hour null: the posts without a time
export const getPostsOfHour = (posts, hour) =>
  posts.filter((post) => (parseDateTime(post.to_be_posted_date, post.to_be_posted_time ?? "")?.getHours() ?? null) === hour);

// A month of posts in one line: "62 posts · 40 posted · 5 days ahead without a post".
// Days ahead are today and later
export function getMonthSummary(year, month, postsByDate, now = new Date()) {
  const firstDay = new Date(year, month - 1, 1);
  const days = eachDayOfInterval({ start: firstDay, end: endOfMonth(firstDay) }).map(serializeUrlDate);
  const posts = days.flatMap((day) => postsByDate[day] ?? []);
  const postedCount = posts.filter((post) => post.status === "posted").length;
  const emptyCount = days.filter((day) => day >= serializeUrlDate(now) && !postsByDate[day]).length;

  const parts = [posts.length === 1 ? "1 post" : `${posts.length} posts`, `${postedCount} posted`];
  if (emptyCount > 0) parts.push(`${emptyCount} ${emptyCount === 1 ? "day" : "days"} ahead without a post`);
  return parts.join(" · ");
}
