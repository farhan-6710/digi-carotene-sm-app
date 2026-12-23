import { LEARNING_NEW_BEST_DAYS, LEARNING_NEW_BEST_GAP } from "@/constants/growth/learning/learning";
import { addDays, countDaysOfData } from "@/utils/growth/learning/autoBenchmarkDates";
import { computeGap } from "@/utils/growth/learning/gapStatus";
import { kpisFromMetricRows, totalResults } from "@/utils/growth/learning/kpiFromMetrics";

// "collecting" until there is a benchmark, then "tracking". newBest: the last 7 days beat the benchmark
export function resolveLearningMode(input) {
  const daysOfData = countDaysOfData(input.dailyRows);
  if (!input.activeBenchmark) return { state: "collecting", newBest: false, daysOfData };
  return { state: "tracking", newBest: hasNewBest(input), daysOfData };
}

function hasNewBest({ dailyRows, activeBenchmark, primaryKpi, primaryDirection, minResults }) {
  const today = new Date().toISOString().slice(0, 10);
  const dismissedUntil = activeBenchmark.new_best_dismissed_until;
  if (dismissedUntil && today <= dismissedUntil) return false;

  // The newest complete days that have numbers. Today is not complete yet
  const recent = dailyRows
    .filter((row) => row.metric_date.slice(0, 10) <= addDays(today, -1))
    .sort((a, b) => b.metric_date.localeCompare(a.metric_date))
    .slice(0, LEARNING_NEW_BEST_DAYS);
  if (recent.length < LEARNING_NEW_BEST_DAYS) return false;
  if (totalResults(recent) < minResults) return false;

  const benchmarkValue = activeBenchmark.values[primaryKpi];
  const current = kpisFromMetricRows(recent)[primaryKpi];
  if (benchmarkValue === undefined || current === undefined) return false;
  const gap = computeGap(current, benchmarkValue, primaryDirection);
  return gap !== null && gap >= LEARNING_NEW_BEST_GAP;
}
