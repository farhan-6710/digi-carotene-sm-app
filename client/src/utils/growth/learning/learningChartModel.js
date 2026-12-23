import { LEARNING_RATIO_KPI_KEYS } from "@/constants/growth/learning/learning";
import {
  frequencyRangeMid,
  readFrequencyRange,
} from "@/utils/growth/learning/gapStatus";
import { readKpiValue } from "@/utils/growth/learning/kpiFromMetrics";
import { dayLabel, formatCompact } from "@/utils/growth/shared/formatters";

// Axis / tooltip labels. Ratios stay as percent so small CTRs do not round to 0
export function formatChartValue(key, value) {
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

// Chart rows, benchmark line / band, auto windows, y-axis domain and the caption for the learning chart
export function buildLearningChartModel({
  points,
  chartKpi,
  benchmark,
  fallbackValues = null,
}) {
  const data = points.map((p) => ({
    date: p.date,
    label: dayLabel(p.date),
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
      : (values ? readKpiValue(values, chartKpi) : null);
  const windows =
    benchmark?.mode === "auto" ? (benchmark.best_windows) : [];
  const showDots = plottedCount > 0 && plottedCount <= 14;
  const yNumbers = data
    .map((row) => row.value)
    .filter((value) => value !== null && Number.isFinite(value));
  if (benchmarkValue !== null) yNumbers.push(benchmarkValue);
  if (freqRange) yNumbers.push(freqRange.min, freqRange.max);
  const yDomain = (() => {
    if (yNumbers.length === 0) return undefined;
    const min = Math.min(...yNumbers);
    const max = Math.max(...yNumbers);
    const pad = (max - min) * 0.1 || Math.abs(max) * 0.1 || 1;
    return [Math.max(0, min - pad), max + pad];
  })();

  const description = usingDefault
    ? "The dashed line is a usual day."
    : freqRange && freqRange.min !== freqRange.max
      ? "The shaded part is where it should be."
      : windows.length > 0
        ? "The shaded days are the best periods that the benchmark comes from."
        : null;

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
