import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
} from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type {
  AutoBenchmarkPreview,
  CampaignBenchmark,
  BenchmarkValues,
  CampaignKpiKey,
  KpiDirection,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { BenchmarkFormState, BenchmarkSaveFields } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import {
  computeFrequencyRangeGap,
  frequencyRangeMid,
  readFrequencyRange,
} from "@/features/growth-and-analytics/utils/learning/gapStatus";
import { kpisFromMetricRows, readKpiValue } from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";

/** KPIs over the last 7 days (today included). */
export function currentWindowKpis(dailyRows: CampaignMetricRow[]): BenchmarkValues {
  const today = new Date().toISOString().slice(0, 10);
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 6);
  const fromStr = from.toISOString().slice(0, 10);
  const rows = dailyRows.filter((r) => r.date.slice(0, 10) >= fromStr);
  return kpisFromMetricRows(rows);
}

/** Current value, target (band mid for frequency) and gap for one row of the preview table. */
export function benchmarkPreviewRow(
  key: CampaignKpiKey,
  current7d: BenchmarkValues,
  previewValues: BenchmarkValues,
  direction: KpiDirection,
) {
  const current = readKpiValue(current7d, key);
  const freqRange =
    key === "frequency"
      ? readFrequencyRange(previewValues)
      : null;
  const target =
    key === "frequency"
      ? frequencyRangeMid(freqRange)
      : readKpiValue(previewValues, key);
  let gap: number | null = null;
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

/** Save payload: auto-only fields are cleared for manual / client targets. */
export function buildBenchmarkSaveFields(
  form: BenchmarkFormState,
  preview: AutoBenchmarkPreview,
  previewValues: BenchmarkValues,
): BenchmarkSaveFields {
  const { mode } = form;
  return {
    mode,
    method: mode === "auto" ? form.method : null,
    windowDays: mode === "auto" ? form.windowDays : null,
    lookbackDays: mode === "auto" ? form.lookbackDays : null,
    minResults: mode === "auto" ? form.minResults : null,
    values: previewValues,
    bestWindows: mode === "auto" ? preview.windows : [],
    eligibleWindows: mode === "auto" ? preview.eligible : 0,
    excluded: mode === "auto" ? preview.excluded : {},
    reason: form.reason.trim() || null,
    agreedWith: mode === "client_target" ? form.agreedWith.trim() || null : null,
    agreedOn: mode === "client_target" ? form.agreedOn || null : null,
    autoAdvance: mode === "auto" ? form.autoAdvance : false,
    suggestUpdates: form.suggestUpdates,
  };
}

/** Form fields start from the current benchmark, else the auto defaults. */
export function initialBenchmarkForm(benchmark: CampaignBenchmark | null): BenchmarkFormState {
  return {
    mode: benchmark?.mode ?? "auto",
    method: benchmark?.method ?? BENCHMARK_DEFAULT_METHOD,
    windowDays: benchmark?.windowDays ?? BENCHMARK_DEFAULT_WINDOW_DAYS,
    lookbackDays: benchmark?.lookbackDays ?? BENCHMARK_DEFAULT_LOOKBACK_DAYS,
    minResults: benchmark?.minResults ?? BENCHMARK_DEFAULT_MIN_RESULTS,
    reason: benchmark?.reason ?? "",
    agreedWith: benchmark?.agreedWith ?? "",
    agreedOn: benchmark?.agreedOn ?? "",
    autoAdvance: benchmark?.autoAdvance ?? false,
    suggestUpdates: benchmark?.suggestUpdates ?? true,
  };
}
