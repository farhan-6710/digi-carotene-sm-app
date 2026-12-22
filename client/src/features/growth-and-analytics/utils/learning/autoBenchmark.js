import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
} from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import { collectWindowCandidates } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkCandidates";
import { toDateOnly } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkDates";
import { pickBenchmarkWindows } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkPicks";
import {
  buildLookbackDates,
  windowMedians,
} from "@/features/growth-and-analytics/utils/learning/autoBenchmarkWindows";
import { kpisFromMetricRows } from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";

/**
 * Auto benchmark from daily metrics (PDF §7.2).
 * Uses complete days only, ending no later than 3 days ago.
 */
export function computeAutoBenchmark(dailyRows, cfg) {
  const windowDays = cfg.windowDays ?? BENCHMARK_DEFAULT_WINDOW_DAYS;
  const lookbackDays = cfg.lookbackDays ?? BENCHMARK_DEFAULT_LOOKBACK_DAYS;
  const minResults = cfg.minResults ?? BENCHMARK_DEFAULT_MIN_RESULTS;
  const method = cfg.method ?? BENCHMARK_DEFAULT_METHOD;
  const learningDates = cfg.learningDates ?? new Set();
  const byDate = new Map();
  for (const row of dailyRows) {
    byDate.set(toDateOnly(row.date), row);
  }

  const dates = buildLookbackDates(lookbackDays);
  const { medianSpend, medianClicks } = windowMedians(dates, byDate, windowDays);
  const goalChange = cfg.lastGoalChangeAt
    ? toDateOnly(cfg.lastGoalChangeAt)
    : null;
  const { candidates, excluded } = collectWindowCandidates({
    dates,
    byDate,
    windowDays,
    minResults,
    primaryKpi: cfg.primaryKpi,
    goalChange,
    learningDates,
    medianSpend,
    medianClicks,
  });

  if (candidates.length === 0) {
    return {
      status: "insufficient_data",
      values: {},
      windows: [],
      eligible: 0,
      excluded,
      method,
    };
  }

  const picked = pickBenchmarkWindows(candidates, method, cfg.primaryDirection);

  if (picked.length === 0) {
    return {
      status: "insufficient_data",
      values: {},
      windows: [],
      eligible: candidates.length,
      excluded,
      method,
    };
  }

  const combinedRows = picked.flatMap((w) => w.rows);
  const values = kpisFromMetricRows(combinedRows);
  // Frequency ideal band: ±15% around the auto value (manual uses explicit min/max).
  const freq = values.frequency;
  if (typeof freq === "number" && freq > 0) {
    values.frequency_min = Number((freq * 0.85).toFixed(3));
    values.frequency_max = Number((freq * 1.15).toFixed(3));
  }
  const windows = picked.map((w) => ({
    start: w.start,
    end: w.end,
  }));

  return {
    status: "ok",
    values,
    windows,
    eligible: candidates.length,
    excluded,
    method,
  };
}
