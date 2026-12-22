import { format, getDaysInMonth } from "date-fns";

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

export function buildPublishingComparisonChart(input) {
  const currentDate = new Date(input.currentYear, input.currentMonth - 1, 1);
  const previousDate = new Date(input.previousYear, input.previousMonth - 1, 1);
  const dayCount = Math.max(
    getDaysInMonth(currentDate),
    getDaysInMonth(previousDate),
  );

  const currentByDay = countPostedByDayOfMonth(input.currentMonthPosts);
  const previousByDay = countPostedByDayOfMonth(input.previousMonthPosts);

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
    currentMonthLabel: format(currentDate, "MMM yyyy"),
    previousMonthLabel: format(previousDate, "MMM yyyy"),
    currentTotal,
    previousTotal,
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
