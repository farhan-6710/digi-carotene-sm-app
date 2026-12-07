import {
  CONTRIBUTION_END_DAY,
  CONTRIBUTION_END_MONTH,
  CONTRIBUTION_YEAR,
} from "@/features/analytics/constants/contributionYear";

/** Deterministic sample counts for the Analytics contribution graph (mock data). */

export function formatDateKey(year: number, month: number, day: number): string {
  const paddedMonth = String(month + 1).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");
  return `${year}-${paddedMonth}-${paddedDay}`;
}

function seededValue(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function generateCompletedCount(date: Date): number {
  const dayOfWeek = date.getDay();
  const month = date.getMonth();
  const day = date.getDate();
  const seed = date.getFullYear() * 10000 + (month + 1) * 100 + day;
  const random = seededValue(seed);

  if (month === 7 && day >= 10 && day <= 18) {
    return random > 0.55 ? 0 : 1;
  }

  if (dayOfWeek === 0 || dayOfWeek === 6) {
    if (random < 0.08) {
      return 0;
    }

    if (random < 0.35) {
      return Math.floor(random * 3) + 1;
    }

    return Math.floor(random * 5) + 3;
  }

  if (random < 0.04) {
    return 0;
  }

  if (random < 0.2) {
    return Math.floor(random * 4) + 1;
  }

  if (random < 0.55) {
    return Math.floor(random * 3) + 4;
  }

  return Math.floor(random * 3) + 6;
}

function buildDailyCountsForYear(
  year: number,
  endMonth: number,
  endDay: number,
): Record<string, number> {
  const counts: Record<string, number> = {};
  const today = new Date(year, endMonth, endDay);

  for (let month = 0; month < 12; month += 1) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);

      if (date > today) {
        continue;
      }

      const dateKey = formatDateKey(year, month, day);
      counts[dateKey] = generateCompletedCount(date);
    }
  }

  return counts;
}

export function buildDailyContributionCounts(): Record<string, number> {
  return buildDailyCountsForYear(
    CONTRIBUTION_YEAR,
    CONTRIBUTION_END_MONTH,
    CONTRIBUTION_END_DAY,
  );
}
