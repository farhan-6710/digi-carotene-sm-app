import { LEARNING_NEW_BEST_DAYS, LEARNING_NEW_BEST_GAP } from "@/constants/results/learning/learning";
import { compareWithTarget, computeGap, gapToStatus } from "@/utils/results/learning/gapStatus";
import { kpiDirection, kpiLabel } from "@/utils/results/learning/kpiLabels";
import { kpisFromMetricRows, readKpiValue, totalResults } from "@/utils/results/learning/kpiValues";
import { countDaysOfData, filterRowsByRange, getTodayUtc, rangeNote, toDay } from "@/utils/results/learning/learningDays";
import { getUsualDayTargets } from "@/utils/results/learning/usualDay";

const MOST_CARDS = 5;

// One number card: the value, its target and how far it is from it. A usual day needs no minimum of results
function buildKpiCard(key, { rows, targets, primaryKpi, minResults, isDefault }) {
  const current = readKpiValue(kpisFromMetricRows(rows), key);
  const { target, gap } = compareWithTarget(key, current, targets, kpiDirection(key));
  const hasEnoughResults = isDefault || totalResults(rows) >= minResults;

  return {
    key,
    label: kpiLabel(key),
    primary: key === primaryKpi,
    current,
    benchmark: target,
    gap,
    status: target === null ? "not_enough_data" : gapToStatus(gap, hasEnoughResults),
  };
}

// True when the last 7 days beat the benchmark, unless someone hid that message for now
function hasNewBest(days, benchmark, { primary_kpi, primary_direction, min_results }) {
  const today = getTodayUtc();
  if (benchmark.new_best_dismissed_until && today <= benchmark.new_best_dismissed_until) return false;

  // The newest days with numbers. Today is not complete yet
  const newest = days
    .filter((day) => toDay(day.metric_date) < today)
    .sort((a, b) => b.metric_date.localeCompare(a.metric_date))
    .slice(0, LEARNING_NEW_BEST_DAYS);
  if (newest.length < LEARNING_NEW_BEST_DAYS || totalResults(newest) < min_results) return false;

  const target = benchmark.values[primary_kpi];
  const current = kpisFromMetricRows(newest)[primary_kpi];
  if (target === undefined || current === undefined) return false;
  const gap = computeGap(current, target, primary_direction);
  return gap !== null && gap >= LEARNING_NEW_BEST_GAP;
}

// What a learning tab shows: the cards and the chart for the chosen days, next to the active benchmark.
// Without a benchmark they are compared with a usual day, from every stored day
export function buildLearningView({ learning, account, rangeDays, chartKpi }) {
  const { days, kpi_config, active_benchmark } = learning;
  const { primary_kpi, secondary_kpis, min_results } = kpi_config;
  const { rows, end } = filterRowsByRange(days, rangeDays);
  const kpiKeys = [...new Set([primary_kpi, ...secondary_kpis])].slice(0, MOST_CARDS);

  const usualDay = active_benchmark ? {} : getUsualDayTargets(days, kpiKeys);
  const isDefault = Object.keys(usualDay).length > 0;
  const targets = active_benchmark?.values ?? (isDefault ? usualDay : null);

  return {
    name: learning.name,
    currencyCode: account.currency_code,
    kpiConfig: kpi_config,
    benchmark: active_benchmark,
    pendingBenchmark: learning.pending_benchmark,
    displayBenchmarkValues: targets,
    benchmarkIsDefault: isDefault,
    hasNewBest: Boolean(active_benchmark) && hasNewBest(days, active_benchmark, kpi_config),
    daysOfData: countDaysOfData(days),
    kpiKeys,
    kpis: kpiKeys.map((key) =>
      buildKpiCard(key, { rows, targets, primaryKpi: primary_kpi, minResults: min_results, isDefault }),
    ),
    // The chart shows the same days as the cards, oldest first
    chartPoints: rows
      .toSorted((a, b) => a.metric_date.localeCompare(b.metric_date))
      .map((row) => ({ date: toDay(row.metric_date), value: readKpiValue(kpisFromMetricRows([row]), chartKpi) })),
    rangeNote: rangeNote(end),
  };
}
