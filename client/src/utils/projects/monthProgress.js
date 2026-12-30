import { differenceInCalendarDays, format, getDaysInMonth, parseISO } from "date-fns";

import { PROMISED_POST_TYPES } from "@/constants/projects/promisedPosts";
import { getMonthDays } from "@/utils/posts/monthDays";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

// The first and last day of the month of this day, such as { from: "2026-12-01", to: "2026-12-31" }
export const getDaysOfMonth = (today) => getMonthDays(today.getFullYear(), today.getMonth() + 1);

// Today counts as a day that is left
export const getDaysLeft = (today) => getDaysInMonth(today) - today.getDate() + 1;

// How many days of this month are over since the project started. Today is not over
function getDaysOver(project, today) {
  const start = project.start_date ?? format(new Date(project.created_at), "yyyy-MM-dd");
  const { from } = getDaysOfMonth(today);
  return Math.max(0, differenceInCalendarDays(today, parseISO(start > from ? start : from)));
}

// What a social media project promised for this month, and how far it is. `posts` may hold other projects and months.
// More stories than promised do not make up for a missing reel. `expected`: how many should be done by last night
export function getMonthProgress(project, posts, today) {
  const { from, to } = getDaysOfMonth(today);
  const monthPosts = posts.filter(
    (post) => post.project_id === project.id && post.to_be_posted_date >= from && post.to_be_posted_date <= to,
  );

  const types = PROMISED_POST_TYPES.map(({ type, column, label, one }) => {
    const ofType = monthPosts.filter((post) => post.post_type === type);
    const posted = ofType.filter((post) => post.status === "posted").length;
    return { type, label, one, promised: project[column] ?? 0, posted, planned: ofType.length };
  });

  const promised = sum(types.map((item) => item.promised));
  const done = sum(types.map((item) => Math.min(item.posted, item.promised)));
  const expected = Math.floor((promised * getDaysOver(project, today)) / getDaysInMonth(today));
  return { types, monthPosts, promised, done, expected, behindBy: Math.max(0, expected - done) };
}

// The progress in two or three words
export function getProgressLabel({ promised, done, behindBy }) {
  if (promised === 0) return "Nothing promised";
  if (done === promised) return "All done";
  return behindBy > 0 ? `Behind by ${behindBy}` : "On track";
}

// The projects that are most behind first, then those with the most left to do
export function sortByBehind(rows) {
  const left = ({ progress }) => progress.promised - progress.done;
  return [...rows].sort((a, b) => b.progress.behindBy - a.progress.behindBy || left(b) - left(a));
}

// "2 reels", "1 story". \u00a0 keeps the number and the word on one line
function toCountText(count, one) {
  const many = one.endsWith("y") ? `${one.slice(0, -1)}ies` : `${one}s`;
  return `${count}\u00a0${count === 1 ? one : many}`;
}

// What has to happen next for the promised posts of this month: first what is late, then what has no day yet.
// progress: from getMonthProgress
export function getMonthNextStep({ types, monthPosts, promised, done }, today) {
  const late = monthPosts.filter(
    (post) => post.status !== "posted" && post.to_be_posted_date < serializeUrlDate(today),
  ).length;
  const missing = types
    .filter((item) => item.promised > item.planned)
    .map((item) => toCountText(item.promised - item.planned, item.one));

  const steps = [
    late > 0 && `${toCountText(late, "post")} should be out already.`,
    missing.length > 0 && `Still to plan this month: ${missing.join(", ")}.`,
  ].filter(Boolean);

  if (steps.length > 0) return steps.join(" ");
  if (promised === 0) return "No posts are promised for this month.";
  return done === promised ? "Every promised post of this month is out." : "Every promised post has a day.";
}
