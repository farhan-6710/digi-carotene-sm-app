import { LEARNING_RATIO_KPI_KEYS } from "@/constants/results/learning/learning";
import { kpiDirection } from "@/utils/results/learning/kpiLabels";
import { kpisFromMetricRows, median, readKpiValue } from "@/utils/results/learning/kpiValues";
import { getTodayUtc, toDay } from "@/utils/results/learning/learningDays";

// The target is this much better than a usual day
const NUDGE = 0.08;

// Half of the days, those with the closest values: { low, high, center }
function getUsualRange(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const count = Math.ceil(sorted.length / 2);
  const slices = sorted.slice(0, sorted.length - count + 1).map((_, start) => sorted.slice(start, start + count));
  const widthOf = (slice) => slice.at(-1) - slice[0];
  const closest = slices.reduce((best, slice) => (widthOf(slice) < widthOf(best) ? slice : best));
  return { low: closest[0], high: closest.at(-1), center: median(closest) };
}

// A little better than the middle, but still a value that such a day has
function nudgeToBetter({ low, high, center }, direction) {
  if (direction === "lower") return Math.min(center, Math.max(low, center * (1 - NUDGE)));
  return Math.max(center, Math.min(high, center * (1 + NUDGE)));
}

// The targets without a benchmark: a usual good day, from every stored day up to today. A KPI without numbers is left out.
// Frequency gets a range, because too low is not better
export function getUsualDayTargets(days, keys) {
  const today = getTodayUtc();
  const kpisPerDay = days.filter((day) => toDay(day.metric_date) <= today).map((day) => kpisFromMetricRows([day]));
  const targets = {};

  for (const key of keys) {
    const values = kpisPerDay.map((kpis) => readKpiValue(kpis, key)).filter((value) => value !== null && value > 0);
    if (values.length === 0) continue;

    const range = getUsualRange(values);
    if (key !== "frequency") {
      const decimals = LEARNING_RATIO_KPI_KEYS.has(key) ? 4 : 2;
      targets[key] = Number(nudgeToBetter(range, kpiDirection(key)).toFixed(decimals));
      continue;
    }

    targets.frequency = Number(range.center.toFixed(3));
    if (range.high > range.low) {
      targets.frequency_min = Number(range.low.toFixed(3));
      targets.frequency_max = Number(range.high.toFixed(3));
    }
  }
  return targets;
}
