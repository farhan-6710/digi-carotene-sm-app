import {
  CONTRIBUTION_END_DAY,
  CONTRIBUTION_END_MONTH,
  CONTRIBUTION_YEAR,
} from "@/features/analytics/constants/contributionYear";
import type {
  ContributionWeek,
  DayContribution,
  MonthLabel,
} from "@/features/analytics/types/types";
import { formatDateKey } from "@/features/analytics/utils/mockContributionCounts";
import { getPostActivityLevel } from "@/features/analytics/utils/postActivityLevels";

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

export function buildContributionWeeks(
  dailyCounts: Record<string, number>,
): ContributionWeek[] {
  const weeks: ContributionWeek[] = [];
  const today = new Date(
    CONTRIBUTION_YEAR,
    CONTRIBUTION_END_MONTH,
    CONTRIBUTION_END_DAY,
  );
  const yearStart = new Date(CONTRIBUTION_YEAR, 0, 1);
  const yearEnd = new Date(CONTRIBUTION_YEAR, 11, 31);

  const gridStart = new Date(yearStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const cursor = new Date(gridStart);
  let weekIndex = 0;

  while (cursor <= yearEnd || cursor.getDay() !== 0) {
    const days: (DayContribution | null)[] = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const inYear =
        cursor.getFullYear() === CONTRIBUTION_YEAR &&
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
