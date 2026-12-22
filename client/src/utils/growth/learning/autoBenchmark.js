import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
} from "@/constants/growth/learning/campaignLearning";
import { collectWindowCandidates } from "@/utils/growth/learning/autoBenchmarkCandidates";
import { toDateOnly } from "@/utils/growth/learning/autoBenchmarkDates";
import { pickBenchmarkWindows } from "@/utils/growth/learning/autoBenchmarkPicks";
import {
  buildLookbackDates,
  windowMedians,
} from "@/utils/growth/learning/autoBenchmarkWindows";
import { kpisFromMetricRows } from "@/utils/growth/learning/kpiFromMetrics";

/**
 * Auto benchmark from daily metrics (PDF §7.2).
 * Uses complete days only, ending no later than 3 days ago.
 */
export function computeAutoBenchmark(dailyRows, cfg) {
  const windowDays = cfg.window_days ?? BENCHMARK_DEFAULT_WINDOW_DAYS;
  const lookbackDays = cfg.lookback_days ?? BENCHMARK_DEFAULT_LOOKBACK_DAYS;
  const minResults = cfg.min_results ?? BENCHMARK_DEFAULT_MIN_RESULTS;
  const method = cfg.method ?? BENCHMARK_DEFAULT_METHOD;
  const learningDates = cfg.learningDates ?? new Set();
  const byDate = new Map();
  for (const row of dailyRows) {
    byDate.set(toDateOnly(row.metric_date), row);
  }

  const dates = buildLookbackDates(lookbackDays);
  const { medianSpend, medianClicks } = windowMedians(dates, byDate, windowDays);
  const goalChange = cfg.last_goal_change_at
    ? toDateOnly(cfg.last_goal_change_at)
    : null;
  const { candidates, excluded } = collectWindowCandidates({
    dates,
    byDate,
    windowDays,
    minResults,
    primaryKpi: cfg.primary_kpi,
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

  const picked = pickBenchmarkWindows(candidates, method, cfg.primary_direction);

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
