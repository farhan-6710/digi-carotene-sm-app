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

// What a learning tab shows: the cards and the chart for the chosen period, against the active benchmark.
// Without a benchmark the targets come from the full history
export function buildCampaignLearningView({ learning, account, rangeDays, chartKpi }) {
  const { days, kpi_config, active_benchmark } = learning;
  const metricWindow = filterRowsByRange(days, rangeDays);
  const currentRows = metricWindow.rows;
  const keys = [
    kpi_config.primary_kpi,
    ...kpi_config.secondary_kpis.filter((key) => key !== kpi_config.primary_kpi),
  ].slice(0, 5);

  // Full stored history. rangeDays changes the cards and chart only.
  const defaultValues = active_benchmark ? null : idealBenchmarkValues(days, keys);
  const hasDefault = defaultValues !== null && Object.keys(defaultValues).length > 0;
  const targets = active_benchmark?.values ?? (hasDefault ? defaultValues : null);
  const isDefault = !active_benchmark && hasDefault;

  const kpis = keys.map((key) =>
    buildKpiCard({
      key,
      primary: key === kpi_config.primary_kpi,
      currentRows,
      allDailyRows: days,
      targets,
      isDefault,
      minResults: kpi_config.min_results,
    }),
  );

  const learningMode = resolveLearningMode({
    dailyRows: days,
    activeBenchmark: active_benchmark,
    primaryKpi: kpi_config.primary_kpi,
    primaryDirection: kpi_config.primary_direction,
    minResults: kpi_config.min_results,
  });

  // Same window as KPI cards — chart used to ignore rangeDays and looked empty/odd.
  const chartSource = [...currentRows].sort((a, b) =>
    a.metric_date.localeCompare(b.metric_date),
  );
  const chartPoints = chartSource.map((row) => ({
    date: row.metric_date.slice(0, 10),
    value: readKpiValue(kpisFromMetricRows([row]), chartKpi),
  }));

  return {
    name: learning.name,
    status: learning.status,
    platform: account.platform,
    clientName: account.client_name,
    currencyCode: account.currency_code,
    lastSyncedAt: account.last_synced_at,
    isStale: isSyncStale(account.last_synced_at),
    learningMode,
    kpiConfig: kpi_config,
    benchmark: active_benchmark,
    pendingBenchmark: learning.pending_benchmark,
    displayBenchmarkValues: targets,
    benchmarkIsDefault: isDefault,
    kpis,
    chartPoints,
    rangeNote: rangeNote(metricWindow.end),
  };
}
