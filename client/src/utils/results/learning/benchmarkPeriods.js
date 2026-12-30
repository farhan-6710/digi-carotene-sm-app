import { kpisFromMetricRows, median, totalResults, totalSpend } from "@/utils/results/learning/kpiValues";
import { getTodayUtc } from "@/utils/results/learning/learningDays";
import { addDays } from "@/utils/shared/isoDay";

// Newer days may still be incomplete
const NEWEST_DAY_AGO = 3;
const MOST_LEARNING_DAYS = 2;

// Every day that Auto looks at, oldest first
function getLookbackDays(lookbackDays) {
  const last = addDays(getTodayUtc(), -NEWEST_DAY_AGO);
  return Array.from({ length: lookbackDays }, (_, index) => addDays(last, index + 1 - lookbackDays));
}

// What a period usually spends, and how many clicks a day usually gets
function getUsualVolume(rows, windowDays) {
  const spends = rows
    .map((_, index) => rows.slice(index, index + windowDays))
    .filter((period) => period.length === windowDays)
    .map(totalSpend);
  return { usualSpend: median(spends), usualClicks: median(rows.map((row) => row.clicks)) };
}

// Why a period does not count, or null when it does
function findProblem({ days, rows }, { goalChange, learningDates, minResults, usualSpend, usualClicks }) {
  if (goalChange && days[0] <= goalChange) return "before_goal_change";
  if (days.filter((day) => learningDates.has(day)).length > MOST_LEARNING_DAYS) return "learning";
  if (totalResults(rows) < minResults) return "low_volume";
  if (usualSpend > 0 && totalSpend(rows) < 0.5 * usualSpend) return "low_spend";
  // Many clicks and not one result on a day: the results were probably not counted
  const isNotCounted = (row) => row.conversions === 0 && usualClicks > 0 && row.clicks >= 3 * usualClicks;
  return rows.some(isNotCounted) ? "tracking" : null;
}

// Every period that Auto can choose from: { periods: [{ start, end, rows, primaryValue }], excluded }.
// Only periods with numbers on each day count. `excluded` says how many others were left out, and why
export function getBenchmarkPeriods({ rowByDay, windowDays, lookbackDays, primaryKpi, ...rules }) {
  const allDays = getLookbackDays(lookbackDays);
  const storedRows = allDays.map((day) => rowByDay.get(day)).filter(Boolean);
  const limits = { ...rules, ...getUsualVolume(storedRows, windowDays) };
  const excluded = { learning: 0, low_volume: 0, low_spend: 0, tracking: 0, before_goal_change: 0 };
  const periods = [];

  for (let index = 0; index + windowDays <= allDays.length; index += 1) {
    const days = allDays.slice(index, index + windowDays);
    const rows = days.map((day) => rowByDay.get(day)).filter(Boolean);
    if (rows.length < windowDays) continue;

    const problem = findProblem({ days, rows }, limits);
    if (problem) {
      excluded[problem] += 1;
      continue;
    }

    const primaryValue = kpisFromMetricRows(rows)[primaryKpi];
    if (primaryValue === undefined || Number.isNaN(primaryValue)) continue;
    periods.push({ start: days[0], end: days.at(-1), rows, primaryValue });
  }

  return { periods, excluded };
}
