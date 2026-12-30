import { eachDayOfInterval, endOfWeek, endOfYear, format, isSameYear, startOfWeek, startOfYear } from "date-fns";

// How dark the square of a day is, from 0 to 4
function getActivityLevel(postCount) {
  if (postCount <= 0) return 0;
  if (postCount <= 2) return 1;
  if (postCount <= 4) return 2;
  if (postCount <= 6) return 3;
  return 4;
}

// One square of the graph. The days after today have no posts yet
function toSquare(day, today, posts) {
  const date = format(day, "yyyy-MM-dd");
  const isFuture = day > today;
  const postCount = isFuture ? 0 : posts.filter((post) => post.posted_date === date).length;
  return { date, completedCount: postCount, level: getActivityLevel(postCount), isFuture };
}

// The activity graph of this calendar year: posted posts per day, by the day they were posted.
// Each week is a column from Sunday to Saturday. A day of another year is null
export function buildYearActivity(posts, today = new Date()) {
  const posted = posts.filter((post) => post.status === "posted");
  const days = eachDayOfInterval({ start: startOfWeek(startOfYear(today)), end: endOfWeek(endOfYear(today)) });

  const weeks = Array.from({ length: days.length / 7 }, (_, index) => ({
    index,
    days: days
      .slice(index * 7, index * 7 + 7)
      .map((day) => (isSameYear(day, today) ? toSquare(day, today, posted) : null)),
  }));

  // Each month with its first and last column
  const monthLabels = Array.from({ length: 12 }, (_, month) => {
    const hasMonth = (week) => week.days.some((day) => day && Number(day.date.slice(5, 7)) === month + 1);
    return {
      label: format(new Date(today.getFullYear(), month, 1), "MMM"),
      startColumn: weeks.findIndex(hasMonth),
      endColumn: weeks.findLastIndex(hasMonth),
    };
  });

  return { year: today.getFullYear(), weeks, monthLabels };
}
