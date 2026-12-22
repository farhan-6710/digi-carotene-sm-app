import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
} from "@/constants/growth/learning/campaignLearning";
import {
  computeFrequencyRangeGap,
  frequencyRangeMid,
  readFrequencyRange,
} from "@/utils/growth/learning/gapStatus";
import { kpisFromMetricRows, readKpiValue } from "@/utils/growth/learning/kpiFromMetrics";

/** KPIs over the last 7 days (today included). */
export function currentWindowKpis(dailyRows) {
  const today = new Date().toISOString().slice(0, 10);
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 6);
  const fromStr = from.toISOString().slice(0, 10);
  const rows = dailyRows.filter((r) => r.metric_date.slice(0, 10) >= fromStr);
  return kpisFromMetricRows(rows);
}

/** Current value, target (band mid for frequency) and gap for one row of the preview table. */
export function benchmarkPreviewRow(key, current7d, previewValues, direction) {
  const current = readKpiValue(current7d, key);
  const freqRange =
    key === "frequency"
      ? readFrequencyRange(previewValues)
      : null;
  const target =
    key === "frequency"
      ? frequencyRangeMid(freqRange)
      : readKpiValue(previewValues, key);
  let gap = null;
  if (key === "frequency" && current !== null && freqRange) {
    gap = computeFrequencyRangeGap(
      current,
      freqRange.min,
      freqRange.max,
    );
  } else if (target !== null && current !== null && target !== 0) {
    gap =
      direction === "lower"
        ? (target - current) / target
        : (current - target) / target;
  }
  return { current, freqRange, target, gap };
}

/** What is sent to the server: auto-only fields are cleared for manual / client targets. */
export function buildBenchmarkSaveFields(form, preview, previewValues) {
  const { mode } = form;
  return {
    mode,
    method: mode === "auto" ? form.method : null,
    window_days: mode === "auto" ? form.window_days : null,
    lookback_days: mode === "auto" ? form.lookback_days : null,
    min_results: mode === "auto" ? form.min_results : null,
    values: previewValues,
    best_windows: mode === "auto" ? preview.windows : [],
    eligible_windows: mode === "auto" ? preview.eligible : 0,
    excluded: mode === "auto" ? preview.excluded : {},
    reason: form.reason.trim() || null,
    agreed_with: mode === "client_target" ? form.agreed_with.trim() || null : null,
    agreed_on: mode === "client_target" ? form.agreed_on || null : null,
    auto_advance: mode === "auto" ? form.auto_advance : false,
    suggest_updates: form.suggest_updates,
  };
}

/** Form fields start from the current benchmark, else the auto defaults. */
export function initialBenchmarkForm(benchmark) {
  return {
    mode: benchmark?.mode ?? "auto",
    method: benchmark?.method ?? BENCHMARK_DEFAULT_METHOD,
    window_days: benchmark?.window_days ?? BENCHMARK_DEFAULT_WINDOW_DAYS,
    lookback_days: benchmark?.lookback_days ?? BENCHMARK_DEFAULT_LOOKBACK_DAYS,
    min_results: benchmark?.min_results ?? BENCHMARK_DEFAULT_MIN_RESULTS,
    reason: benchmark?.reason ?? "",
    agreed_with: benchmark?.agreed_with ?? "",
    agreed_on: benchmark?.agreed_on ?? "",
    auto_advance: benchmark?.auto_advance ?? false,
    suggest_updates: benchmark?.suggest_updates ?? true,
  };
}
