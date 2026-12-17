import type {
  CampaignBenchmark,
  CampaignKpiConfig,
  CampaignKpiKey,
  LearningLevel,
  SaveBenchmarkInput,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { CampaignLearningView } from "@/features/growth-and-analytics/types/learning";

type LearningBenchmarks = {
  active: CampaignBenchmark | null;
  pending: CampaignBenchmark | null;
};

/** Metrics and labels of the campaign or ad set on the learning tab. */
export type LearningSource = {
  dailyRows: CampaignMetricRow[];
  name: string;
  status: CampaignMetricRow["status"];
  objective: string | null;
};

export type LearningData = {
  source: LearningSource;
  kpiConfig: CampaignKpiConfig;
  benchmarks: LearningBenchmarks;
};

export type BenchmarkActionsOptions = {
  level: LearningLevel;
  entityId: string;
  benchmarks: LearningBenchmarks;
  reload: () => Promise<void>;
  userId: string | null;
};

/** Benchmark drawer fields; the hook adds account, scope ids, platform, currency and approval. */
export type BenchmarkFormInput = Omit<
  SaveBenchmarkInput,
  "adAccountId" | "campaignId" | "platform" | "currency" | "requireApproval" | "createdBy"
>;

/** What every learning tab shows: campaign, ad set and ad. */
export type LearningState = {
  view: CampaignLearningView | null;
  isLoading: boolean;
  error: string | null;
  rangeDays: number;
  setRangeDays: (days: number) => void;
  chartKpi: CampaignKpiKey;
  setChartKpi: (kpi: CampaignKpiKey) => void;
};

/** Saved benchmark controls of a campaign or ad set. */
export type BenchmarkControls = {
  level: LearningLevel;
  entityId: string;
  adAccountId: string;
  dailyRows: CampaignMetricRow[];
  canApprove: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  historyOpen: boolean;
  setHistoryOpen: (open: boolean) => void;
  saveBenchmark: (input: BenchmarkFormInput) => Promise<void>;
  approvePending: () => Promise<void>;
  rejectPending: () => Promise<void>;
  dismissNewBest: () => Promise<void>;
};

/** A run of complete days that passed every benchmark filter. */
export type WindowCandidate = {
  start: string;
  end: string;
  rows: CampaignMetricRow[];
  results: number;
  spend: number;
  primaryValue: number;
};
