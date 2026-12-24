import { monthLabels } from "@/constants/analytics-reports/postActivity";
import { countPostedByDay, getPostActivityLevel } from "@/utils/analytics-reports/postActivityLevels";

// Local calendar date as `YYYY-MM-DD` (month is 0-based, like `Date#getMonth`).
function formatDateKey(year, month, day) {
  const paddedMonth = String(month + 1).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");
  return `${year}-${paddedMonth}-${paddedDay}`;
}

function buildDayContribution(date, isFuture, dailyCounts) {
  const dateKey = formatDateKey(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const completedCount = isFuture ? 0 : (dailyCounts[dateKey] ?? 0);

  return {
    date: dateKey,
    completedCount,
    level: isFuture ? 0 : getPostActivityLevel(completedCount),
    isFuture,
  };
}

// Week columns for `today`'s calendar year; days after `today` are marked future.
function buildContributionWeeks(dailyCounts, today) {
  const weeks = [];
  const year = today.getFullYear();
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);

  const gridStart = new Date(yearStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const cursor = new Date(gridStart);
  let weekIndex = 0;

  while (cursor <= yearEnd || cursor.getDay() !== 0) {
    const days = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const inYear =
        cursor.getFullYear() === year &&
        cursor >= yearStart &&
        cursor <= yearEnd;

      if (inYear) {
        days.push(buildDayContribution(cursor, cursor > today, dailyCounts));
      } else {
        days.push(null);
      }

      cursor.setDate(cursor.getDate() + 1);
    }

    weeks.push({ index: weekIndex, days });
    weekIndex += 1;

    if (cursor > yearEnd && cursor.getDay() === 0) {
      break;
    }
  }

  return weeks;
}

function buildMonthLabels(weeks) {
  const monthRanges = new Map();

  weeks.forEach((week, columnIndex) => {
    for (const day of week.days) {
      if (!day) {
        continue;
      }

      const [, month] = day.date.split("-").map(Number);
      const existing = monthRanges.get(month);

      if (!existing) {
        monthRanges.set(month, { min: columnIndex, max: columnIndex });
        continue;
      }

      existing.min = Math.min(existing.min, columnIndex);
      existing.max = Math.max(existing.max, columnIndex);
    }
  });

  return Array.from(monthRanges.entries())
    .sort(([monthA], [monthB]) => monthA - monthB)
    .map(([month, range]) => ({
      label: monthLabels[month - 1],
      startColumn: range.min,
      endColumn: range.max,
    }));
}

// The activity graph of this calendar year: posted posts per day, by the day they were posted.
export function buildYearActivity(posts, today = new Date()) {
  const weeks = buildContributionWeeks(countPostedByDay(posts), today);
  return { year: today.getFullYear(), weeks, monthLabels: buildMonthLabels(weeks) };
}
