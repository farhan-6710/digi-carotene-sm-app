import { format, getDaysInMonth, isSameMonth, startOfMonth, subMonths } from "date-fns";

import { toIsoDay } from "@/utils/shared/isoDay";

// A month as PeriodPicker gives it, with January as 1
const toMonth = (date) => ({ mode: "month", year: date.getFullYear(), month: date.getMonth() + 1 });
const toDate = ({ year, month }) => new Date(year, month - 1, 1);

// The months to compare at first: this month and the one before it
export const getFirstMonths = (today = new Date()) => ({
  primary: toMonth(today),
  compare: toMonth(subMonths(today, 1)),
});

// How many posted posts were planned for the days up to this one
const countPostedUntil = (posts, day) =>
  posts.filter((post) => post.status === "posted" && Number(post.to_be_posted_date.slice(8, 10)) <= day).length;

// The part of the posts that went out on the planned day or before, in percent. Counted are the posts that are posted
// and those that should be. Null when there are none yet
export function getOnTimePercent(posts, now = new Date()) {
  const today = toIsoDay(now);
  const due = posts.filter((post) => post.status === "posted" || post.to_be_posted_date < today);
  const onTime = due.filter(
    (post) => post.status === "posted" && !(post.posted_date > post.to_be_posted_date),
  );
  return due.length ? Math.round((onTime.length / due.length) * 100) : null;
}

// Both months as lines that grow with every posted post, by the day it was planned for. The line of this month ends
// today. The totals compare the same days, because a month that has just begun is not behind a full one
export function buildPostsOnTime({ primary, compare, primaryPosts, comparePosts }, now = new Date()) {
  const primaryDate = toDate(primary);
  const compareDate = toDate(compare);
  const isThisMonth = isSameMonth(primaryDate, now);
  const dayCount = Math.max(getDaysInMonth(primaryDate), getDaysInMonth(compareDate));
  const lastDay = isThisMonth ? now.getDate() : dayCount;
  const comparedDay = Math.min(lastDay, getDaysInMonth(compareDate));
  const hasStarted = primaryDate <= startOfMonth(now);

  const points = Array.from({ length: dayCount }, (_, index) => index + 1).map((day) => ({
    day: String(day),
    primary: hasStarted && day <= lastDay ? countPostedUntil(primaryPosts, day) : null,
    compare: countPostedUntil(comparePosts, day),
  }));

  return {
    points,
    primaryLabel: format(primaryDate, "MMM yyyy"),
    compareLabel: format(compareDate, "MMM yyyy"),
    primaryTotal: countPostedUntil(primaryPosts, dayCount),
    compareTotal: countPostedUntil(comparePosts, lastDay),
    comparedDays: isThisMonth ? `day 1 to ${comparedDay}` : "the whole month",
    onTimePercent: getOnTimePercent(primaryPosts, now),
  };
}
