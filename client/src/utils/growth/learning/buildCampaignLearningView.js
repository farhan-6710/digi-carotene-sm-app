import { idealBenchmarkValues } from "@/utils/growth/learning/idealBenchmark";
import {
  kpisFromMetricRows,
  readKpiValue,
} from "@/utils/growth/learning/kpiFromMetrics";
import { buildKpiCard } from "@/utils/growth/learning/learningKpiCards";
import { resolveLearningMode } from "@/utils/growth/learning/learningMode";
import {
  filterRowsByRange,
  rangeNote,
} from "@/utils/growth/learning/learningRange";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";

export function buildCampaignLearningView(input) {
  const metricWindow = filterRowsByRange(input.dailyRows, input.rangeDays);
  const currentRows = metricWindow.rows;
  const keys = [
    input.kpiConfig.primaryKpi,
    ...input.kpiConfig.secondaryKpis.filter(
      (k) => k !== input.kpiConfig.primaryKpi,
    ),
  ].slice(0, 5);

  // Full stored history. rangeDays changes the cards and chart only.
  const defaultValues = input.benchmark
    ? null
    : idealBenchmarkValues(input.dailyRows, keys);
  const hasDefault =
    defaultValues !== null && Object.keys(defaultValues).length > 0;
  const targets = input.benchmark?.values ?? (hasDefault ? defaultValues : null);
  const isDefault = !input.benchmark && hasDefault;

  const kpis = keys.map((key) =>
    buildKpiCard({
      key,
      primary: key === input.kpiConfig.primaryKpi,
      currentRows,
      allDailyRows: input.dailyRows,
      targets,
      isDefault,
      minResults: input.kpiConfig.minResults,
    }),
  );

  const learningMode = resolveLearningMode({
    dailyRows: input.dailyRows,
    activeBenchmark: input.benchmark,
    primaryKpi: input.kpiConfig.primaryKpi,
    primaryDirection: input.kpiConfig.primaryDirection,
    minResults: input.kpiConfig.minResults,
  });

  // Same window as KPI cards — chart used to ignore rangeDays and looked empty/odd.
  const chartSource = [...currentRows].sort((a, b) =>
    a.metric_date.localeCompare(b.metric_date),
  );
  const chartPoints = chartSource.map((row) => ({
    date: row.metric_date.slice(0, 10),
    value: readKpiValue(kpisFromMetricRows([row]), input.chartKpi),
  }));

  return {
    campaignId: input.campaignId,
    campaignName: input.campaignName,
    platform: input.account.platform,
    status: input.status,
    objective: input.objective,
    clientName: input.account.client_name,
    currencyCode: input.account.currency_code,
    lastSyncedAt: input.account.last_synced_at,
    isStale: isSyncStale(input.account.last_synced_at),
    learningMode,
    kpiConfig: input.kpiConfig,
    benchmark: input.benchmark,
    displayBenchmarkValues: targets,
    benchmarkIsDefault: isDefault,
    pendingBenchmark: input.pendingBenchmark,
    kpis,
    chartPoints,
    chartKpi: input.chartKpi,
    rangeNote: rangeNote(metricWindow.end),
  };
}
