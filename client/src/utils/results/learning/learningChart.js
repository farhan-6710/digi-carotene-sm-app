import { LEARNING_RATIO_KPI_KEYS } from "@/constants/results/learning/learning";
import { frequencyRangeMid, readFrequencyRange } from "@/utils/results/learning/gapStatus";
import { readKpiValue } from "@/utils/results/learning/kpiValues";
import { dayLabel, formatCompact } from "@/utils/results/shared/formatters";

// Axis / tooltip labels. Ratios stay as percent so small CTRs do not round to 0
export function formatChartValue(key, value) {
  if (LEARNING_RATIO_KPI_KEYS.has(key)) return `${(value * 100).toFixed(2)}%`;
  if (key === "frequency" || key === "results_per_day" || key === "roas") return value.toFixed(2);
  if (Math.abs(value) > 0 && Math.abs(value) < 10) return value.toFixed(2);
  return formatCompact(value);
}

// The lowest and highest number of the axis, with some room around the lines
function getAxisRange(numbers) {
  if (numbers.length === 0) return undefined;
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const room = (max - min) * 0.1 || Math.abs(max) * 0.1 || 1;
  return [Math.max(0, min - room), max + room];
}

// The line below the title: what the dashed line or the shaded part is
function describeTarget({ usingDefault, freqRange, windows }) {
  if (usingDefault) return "The dashed line is a usual day.";
  if (freqRange && freqRange.min !== freqRange.max) return "The shaded part is where it should be.";
  if (windows.length > 0) return "The shaded days are the best periods that the benchmark comes from.";
  return null;
}

// The learning chart: its days, the benchmark as a line or a band, and the best periods.
// fallbackValues: the usual day, used without a benchmark
export function buildLearningChart({ points, chartKpi, benchmark, fallbackValues = null }) {
  const data = points.map(({ date, value }) => ({ date, label: dayLabel(date), value }));
  const plotted = data.map((day) => day.value).filter((value) => value !== null);

  const targets = benchmark?.values ?? fallbackValues;
  const usingDefault = !benchmark && fallbackValues !== null;
  const freqRange = chartKpi === "frequency" ? readFrequencyRange(targets) : null;
  const singleTarget = targets ? readKpiValue(targets, chartKpi) : null;
  const benchmarkValue = chartKpi === "frequency" ? frequencyRangeMid(freqRange) : singleTarget;
  const windows = benchmark?.mode === "auto" ? benchmark.best_windows : [];

  return {
    data,
    plottedCount: plotted.length,
    freqRange,
    benchmarkValue,
    windows,
    showDots: plotted.length > 0 && plotted.length <= 14,
    yDomain: getAxisRange([
      ...plotted.filter(Number.isFinite),
      ...(benchmarkValue === null ? [] : [benchmarkValue]),
      ...(freqRange ? [freqRange.min, freqRange.max] : []),
    ]),
    description: describeTarget({ usingDefault, freqRange, windows }),
    usingDefault,
  };
}
