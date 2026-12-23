import { compareWithTarget } from "@/utils/growth/learning/gapStatus";
import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
  LEARNING_RATIO_KPI_KEYS,
} from "@/constants/growth/learning/learning";
import { kpisFromMetricRows, readKpiValue } from "@/utils/growth/learning/kpiFromMetrics";

// KPIs over the last 7 days (today included)
export function currentWindowKpis(dailyRows) {
  const today = new Date().toISOString().slice(0, 10);
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 6);
  const fromStr = from.toISOString().slice(0, 10);
  const rows = dailyRows.filter((r) => r.metric_date.slice(0, 10) >= fromStr);
  return kpisFromMetricRows(rows);
}

// One row of the preview table: the last 7 days against the target
export function benchmarkPreviewRow(key, current7d, previewValues, direction) {
  const current = readKpiValue(current7d, key);
  const { range, target, gap } = compareWithTarget(key, current, previewValues, direction);
  return { current, freqRange: range, target, gap };
}

// A saved target as it stands in its field: a rate as a percentage. null: an empty field
export function typedTarget(targets, key) {
  const target = readKpiValue(targets, key);
  if (target === null || !LEARNING_RATIO_KPI_KEYS.has(key)) return target;
  return Number((target * 100).toFixed(4));
}

// What is sent to the server: auto-only fields are cleared for manual / client targets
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

// Form fields start from the current benchmark, else the auto defaults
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
