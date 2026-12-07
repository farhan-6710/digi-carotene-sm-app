import type {
  BenchmarkValues,
  CampaignBenchmark,
  CampaignKpiConfig,
  CampaignKpiKey,
  KpiDirection,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignRow } from "@/features/growth-and-analytics/types/campaigns";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";

export type LearningModeState = "collecting" | "tracking";

export type GapStatus =
  | "on_track"
  | "below"
  | "off_track"
  | "not_enough_data";

export type LearningModeView = {
  state: LearningModeState;
  newBest: boolean;
  daysOfData: number;
  resultsInLookback: number;
};

export type KpiCardView = {
  key: CampaignKpiKey;
  label: string;
  primary: boolean;
  direction: KpiDirection;
  current: number | null;
  /** Midpoint / single target (chart + list). */
  benchmark: number | null;
  /** True when this target is the 30-day default, not a saved benchmark. */
  benchmarkIsDefault: boolean;
  /** Frequency ideal band (when set). */
  benchmarkMin: number | null;
  benchmarkMax: number | null;
  gap: number | null;
  status: GapStatus;
  volumeOk: boolean;
  sparkline: number[];
};

export type CampaignLearningView = {
  campaignId: string;
  campaignName: string;
  platform: AdAccountKind;
  status: CampaignRow["status"];
  objective: string | null;
  clientName: string;
  currencyCode: string;
  lastSyncedAt: string | null;
  isStale: boolean;
  learningMode: LearningModeView;
  kpiConfig: CampaignKpiConfig;
  benchmark: CampaignBenchmark | null;
  /** Saved values, or the 30-day default when nothing is saved. */
  displayBenchmarkValues: BenchmarkValues | null;
  benchmarkIsDefault: boolean;
  pendingBenchmark: CampaignBenchmark | null;
  kpis: KpiCardView[];
  chartPoints: Array<{ date: string; value: number | null }>;
  chartKpi: CampaignKpiKey;
  /** Explains whether 7/14/30 ends today or on the last day with results. */
  rangeNote: string;
};
