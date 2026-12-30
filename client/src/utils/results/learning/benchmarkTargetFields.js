import { LEARNING_RATIO_KPI_KEYS } from "@/constants/results/learning/learning";
import { compareWithTarget } from "@/utils/results/learning/gapStatus";
import { kpisFromMetricRows, readKpiValue } from "@/utils/results/learning/kpiValues";
import { getTodayUtc, toDay } from "@/utils/results/learning/learningDays";
import { addDays } from "@/utils/shared/isoDay";

// The KPIs of the last 7 days, with today
export function getLastWeekKpis(days) {
  const from = addDays(getTodayUtc(), -6);
  return kpisFromMetricRows(days.filter((day) => toDay(day.metric_date) >= from));
}

// One row of the form: the last 7 days next to the target
export function benchmarkPreviewRow(key, lastWeek, targets, direction) {
  const current = readKpiValue(lastWeek, key);
  const { range, target, gap } = compareWithTarget(key, current, targets, direction);
  return { current, freqRange: range, target, gap };
}

// A saved target as it stands in its field: a rate as a percentage. null: an empty field
export function typedTarget(targets, key) {
  const target = readKpiValue(targets, key);
  if (target === null || !LEARNING_RATIO_KPI_KEYS.has(key)) return target;
  return Number((target * 100).toFixed(4));
}

const readField = (text) => (text === "" ? undefined : Number(text));

// The targets with a new lowest or highest frequency. `frequency` is the middle of the two, or the typed one alone
const middleOr = (typed, other) => (typed !== undefined && other !== undefined ? (typed + other) / 2 : typed);

export function withFrequencyMin(targets, text) {
  const min = readField(text);
  return { ...targets, frequency_min: min, frequency: middleOr(min, targets.frequency_max) };
}

export function withFrequencyMax(targets, text) {
  const max = readField(text);
  return { ...targets, frequency_max: max, frequency: middleOr(max, targets.frequency_min) };
}

// The targets with a new one. A rate is typed as a percentage and saved as a part of 1, as Auto saves it: 1.4 becomes 0.014
export function withTypedTarget(targets, key, text) {
  const value = readField(text);
  const isRate = value !== undefined && LEARNING_RATIO_KPI_KEYS.has(key);
  return { ...targets, [key]: isRate ? value / 100 : value };
}
