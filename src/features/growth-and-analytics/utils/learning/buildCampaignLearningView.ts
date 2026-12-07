import type { AdAccount } from "@/features/growth-and-analytics/types/accounts";
import type {
  CampaignBenchmark,
  CampaignKpiConfig,
  CampaignKpiKey,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { CampaignLearningView } from "@/features/growth-and-analytics/types/learning";
import { idealBenchmarkValues } from "@/features/growth-and-analytics/utils/learning/idealBenchmark";
import {
  kpisFromMetricRows,
  readKpiValue,
} from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";
import { buildKpiCard } from "@/features/growth-and-analytics/utils/learning/learningKpiCards";
import { resolveLearningMode } from "@/features/growth-and-analytics/utils/learning/learningMode";
import {
  filterRowsByRange,
  rangeNote,
} from "@/features/growth-and-analytics/utils/learning/learningRange";
import { isSyncStale } from "@/features/growth-and-analytics/utils/shared/isSyncStale";

export function buildCampaignLearningView(input: {
  campaignId: string;
  campaignName: string;
  status: CampaignMetricRow["status"];
  objective: string | null;
  account: AdAccount;
  dailyRows: CampaignMetricRow[];
  kpiConfig: CampaignKpiConfig;
  benchmark: CampaignBenchmark | null;
  pendingBenchmark: CampaignBenchmark | null;
  rangeDays: number;
  chartKpi: CampaignKpiKey;
}): CampaignLearningView {
  const metricWindow = filterRowsByRange(input.dailyRows, input.rangeDays);
  const currentRows = metricWindow.rows;
  const keys: CampaignKpiKey[] = [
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
    a.date.localeCompare(b.date),
  );
  const chartPoints = chartSource.map((row) => ({
    date: row.date.slice(0, 10),
    value: readKpiValue(kpisFromMetricRows([row]), input.chartKpi),
  }));

  return {
    campaignId: input.campaignId,
    campaignName: input.campaignName,
    platform: input.account.platform,
    status: input.status,
    objective: input.objective,
    clientName: input.account.clientName,
    currencyCode: input.account.currencyCode,
    lastSyncedAt: input.account.lastSyncedAt,
    isStale: isSyncStale(input.account.lastSyncedAt),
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
