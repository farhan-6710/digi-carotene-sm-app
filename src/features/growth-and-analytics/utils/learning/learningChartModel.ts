import { LEARNING_RATIO_KPI_KEYS } from "@/features/growth-and-analytics/constants/learning/learningChart";
import type { LearningPerformanceChartProps } from "@/features/growth-and-analytics/types/learningComponents";
import {
  frequencyRangeMid,
  readFrequencyRange,
} from "@/features/growth-and-analytics/utils/learning/gapStatus";
import { formatCompact } from "@/features/growth-and-analytics/utils/shared/formatters";
import type { CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";

export function shortDate(iso: string): string {
  const parts = iso.slice(0, 10).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[1]}/${parts[2]}`;
}

/** Axis / tooltip labels. Ratios stay as percent so small CTRs do not round to 0. */
export function formatChartValue(key: CampaignKpiKey, value: number): string {
  if (LEARNING_RATIO_KPI_KEYS.has(key)) {
    return `${(value * 100).toFixed(2)}%`;
  }
  if (key === "frequency" || key === "results_per_day" || key === "roas") {
    return value.toFixed(2);
  }
  if (Math.abs(value) > 0 && Math.abs(value) < 10) {
    return value.toFixed(2);
  }
  return formatCompact(value);
}

/** Chart rows, benchmark line / band, auto windows, y-axis domain and the caption for the learning chart. */
export function buildLearningChartModel({
  points,
  chartKpi,
  benchmark,
  fallbackValues = null,
}: Omit<LearningPerformanceChartProps, "currencyCode">) {
  const data = points.map((p) => ({
    date: p.date,
    label: shortDate(p.date),
    value: p.value,
  }));

  const plottedCount = data.filter((d) => d.value !== null).length;
  const values = benchmark?.values ?? fallbackValues;
  const usingDefault = !benchmark && fallbackValues !== null;
  const freqRange =
    chartKpi === "frequency" ? readFrequencyRange(values) : null;
  const benchmarkValue =
    chartKpi === "frequency"
      ? frequencyRangeMid(freqRange)
      : (values?.[chartKpi] ?? null);
  const windows =
    benchmark?.mode === "auto" ? (benchmark.bestWindows ?? []) : [];
  const showDots = plottedCount > 0 && plottedCount <= 14;
  const yNumbers = data
    .map((row) => row.value)
    .filter((value): value is number => value !== null && Number.isFinite(value));
  if (benchmarkValue !== null) yNumbers.push(benchmarkValue);
  if (freqRange) yNumbers.push(freqRange.min, freqRange.max);
  const yDomain = (() => {
    if (yNumbers.length === 0) return undefined;
    const min = Math.min(...yNumbers);
    const max = Math.max(...yNumbers);
    const pad = (max - min) * 0.1 || Math.abs(max) * 0.1 || 1;
    return [Math.max(0, min - pad), max + pad] as [number, number];
  })();

  const description =
    usingDefault
      ? "Dashed line is the default benchmark from the full history. Day filters do not move it."
      : chartKpi === "frequency" && freqRange && freqRange.min !== freqRange.max
        ? "Shaded horizontal band is the ideal frequency range."
        : benchmark?.mode === "auto" && windows.length > 0
          ? "Shaded ranges are the periods used for the auto benchmark."
          : "Daily values for the selected KPI in the range above.";

  return {
    data,
    plottedCount,
    freqRange,
    benchmarkValue,
    windows,
    showDots,
    yDomain,
    description,
    usingDefault,
  };
}
