import type {
  ContributionWeek,
  DayContribution,
  MonthLabel,
} from "@/features/analytics/types/types";
import { getPostActivityLevel } from "@/features/analytics/utils/postActivityLevels";

/** Local calendar date as `YYYY-MM-DD` (month is 0-based, like `Date#getMonth`). */
export function formatDateKey(year: number, month: number, day: number): string {
  const paddedMonth = String(month + 1).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");
  return `${year}-${paddedMonth}-${paddedDay}`;
}

function buildDayContribution(
  date: Date,
  isFuture: boolean,
  dailyCounts: Record<string, number>,
): DayContribution {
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

/** Week columns for `today`'s calendar year; days after `today` are marked future. */
export function buildContributionWeeks(
  dailyCounts: Record<string, number>,
  today: Date,
): ContributionWeek[] {
  const weeks: ContributionWeek[] = [];
  const year = today.getFullYear();
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);

  const gridStart = new Date(yearStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const cursor = new Date(gridStart);
  let weekIndex = 0;

  while (cursor <= yearEnd || cursor.getDay() !== 0) {
    const days: (DayContribution | null)[] = [];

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

export function buildMonthLabels(
  weeks: ContributionWeek[],
  labels: readonly string[],
): MonthLabel[] {
  const monthRanges = new Map<number, { min: number; max: number }>();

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
      label: labels[month - 1],
      startColumn: range.min,
      endColumn: range.max,
    }));
}
