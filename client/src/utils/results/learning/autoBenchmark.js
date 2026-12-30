import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
} from "@/constants/results/learning/learning";
import { getBenchmarkPeriods } from "@/utils/results/learning/benchmarkPeriods";
import { kpisFromMetricRows } from "@/utils/results/learning/kpiValues";
import { toDay } from "@/utils/results/learning/learningDays";

// The best periods that do not overlap, at most `count`
function pickBest(bestFirst, count) {
  const picked = [];
  for (const period of bestFirst) {
    const overlaps = picked.some((other) => period.start <= other.end && period.end >= other.start);
    if (picked.length < count && !overlaps) picked.push(period);
  }
  return picked;
}

// "p80": the one period that is better than 80% of them. "top3" and "best": the best periods
function pickPeriods(periods, method, direction) {
  const isBetter = (a, b) => (direction === "lower" ? a.primaryValue < b.primaryValue : a.primaryValue > b.primaryValue);
  const bestFirst = periods.toSorted((a, b) => (isBetter(a, b) ? -1 : 1));
  if (method !== "p80") return pickBest(bestFirst, method === "top3" ? 3 : 1);

  const index = Math.floor((1 - 0.8) * (bestFirst.length - 1));
  return bestFirst.slice(index, index + 1);
}

// The targets that Auto works out from the days of a campaign or ad set, and the periods they come from
export function computeAutoBenchmark(days, settings) {
  const method = settings.method ?? BENCHMARK_DEFAULT_METHOD;
  const { periods, excluded } = getBenchmarkPeriods({
    rowByDay: new Map(days.map((row) => [toDay(row.metric_date), row])),
    windowDays: settings.window_days ?? BENCHMARK_DEFAULT_WINDOW_DAYS,
    lookbackDays: settings.lookback_days ?? BENCHMARK_DEFAULT_LOOKBACK_DAYS,
    minResults: settings.min_results ?? BENCHMARK_DEFAULT_MIN_RESULTS,
    primaryKpi: settings.primary_kpi,
    goalChange: settings.last_goal_change_at ? toDay(settings.last_goal_change_at) : null,
    learningDates: settings.learningDates ?? new Set(),
  });

  const picked = periods.length ? pickPeriods(periods, method, settings.primary_direction) : [];
  const found = { eligible: periods.length, excluded, method };
  if (picked.length === 0) return { ...found, status: "insufficient_data", values: {}, windows: [] };

  const values = kpisFromMetricRows(picked.flatMap((period) => period.rows));
  const { frequency } = values;
  // Frequency gets a range: 15% below to 15% above
  const range =
    frequency > 0
      ? { frequency_min: Number((frequency * 0.85).toFixed(3)), frequency_max: Number((frequency * 1.15).toFixed(3)) }
      : {};
  return {
    ...found,
    status: "ok",
    values: { ...values, ...range },
    windows: picked.map(({ start, end }) => ({ start, end })),
  };
}
