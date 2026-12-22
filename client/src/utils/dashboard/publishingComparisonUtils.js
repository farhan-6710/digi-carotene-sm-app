import { format, getDaysInMonth, subMonths } from "date-fns";

/** A month as `{ year, month }`, with January as 1. */
export const toMonth = (date) => ({ year: date.getFullYear(), month: date.getMonth() + 1 });

/** The months to compare at first: this month and the one before it. */
export const getFirstMonths = (today = new Date()) => ({
  primary: toMonth(today),
  compare: toMonth(subMonths(today, 1)),
});

/** Day-of-month for chart buckets — schedule day, same as the posts calendar. */
function publishingDayOfMonth(post) {
  const date = post.to_be_posted_date;
  if (!date || date.length < 10) {
    return null;
  }

  const day = Number(date.slice(8, 10));
  if (!Number.isFinite(day) || day < 1) {
    return null;
  }

  return day;
}

function countPostedByDayOfMonth(posts) {
  const counts = new Map();

  for (const post of posts) {
    const day = publishingDayOfMonth(post);
    if (day === null) {
      continue;
    }

    counts.set(day, (counts.get(day) ?? 0) + 1);
  }

  return counts;
}

/** Both months day by day, as many days as the longer one has. */
export function buildPublishingComparisonChart({ primary, compare, primaryPosts, comparePosts }) {
  const primaryDate = new Date(primary.year, primary.month - 1, 1);
  const compareDate = new Date(compare.year, compare.month - 1, 1);
  const dayCount = Math.max(getDaysInMonth(primaryDate), getDaysInMonth(compareDate));

  const currentByDay = countPostedByDayOfMonth(primaryPosts);
  const previousByDay = countPostedByDayOfMonth(comparePosts);

  const points = [];
  let currentTotal = 0;
  let previousTotal = 0;

  for (let day = 1; day <= dayCount; day += 1) {
    const currentMonthCount = currentByDay.get(day) ?? 0;
    const previousMonthCount = previousByDay.get(day) ?? 0;
    currentTotal += currentMonthCount;
    previousTotal += previousMonthCount;
    points.push({
      day: String(day),
      currentMonth: currentMonthCount,
      previousMonth: previousMonthCount,
    });
  }

  let growthPercent = null;
  if (previousTotal > 0) {
    growthPercent = ((currentTotal - previousTotal) / previousTotal) * 100;
  } else if (currentTotal > 0) {
    growthPercent = 100;
  }

  return {
    points,
    primaryLabel: format(primaryDate, "MMM yyyy"),
    compareLabel: format(compareDate, "MMM yyyy"),
    growthPercent,
  };
}

/** "+12.5% vs Nov 2026", or null when there is nothing to compare. */
export function formatGrowthLabel(growthPercent, compareLabel) {
  if (growthPercent === null) return null;
  const rounded = Math.round(growthPercent * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}% vs ${compareLabel}`;
}
