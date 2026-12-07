import type {
  CampaignBenchmark,
  SaveAdsetBenchmarkInput,
  SaveBenchmarkInput,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";

export type LearningBenchmarks = {
  active: CampaignBenchmark | null;
  pending: CampaignBenchmark | null;
};

export type BenchmarkActionsOptions = {
  benchmarks: LearningBenchmarks;
  reload: () => void;
  requireApproval: boolean;
  closeDrawer: () => void;
  approvedBy: string | null;
  approve: (benchmarkId: string, approvedBy: string | null) => Promise<unknown>;
  reject: (benchmarkId: string) => Promise<unknown>;
  dismissNewBestFlag: (benchmarkId: string, until: string) => Promise<unknown>;
};

export type CampaignLearningRaw = {
  dailyRows: CampaignMetricRow[];
  campaignName: string;
  status: CampaignMetricRow["status"];
  objective: string | null;
};

export type AdsetLearningRaw = {
  dailyRows: CampaignMetricRow[];
  adsetName: string;
  objective: string | null;
};

/** Benchmark drawer fields; the hook adds account, scope ids, platform, currency and approval. */
export type AdsetBenchmarkFormInput = Omit<
  SaveAdsetBenchmarkInput,
  | "adAccountId"
  | "campaignId"
  | "adsetId"
  | "platform"
  | "currency"
  | "requireApproval"
  | "createdBy"
>;

/** Benchmark drawer fields; the hook adds account, scope ids, platform, currency and approval. */
export type CampaignBenchmarkFormInput = Omit<
  SaveBenchmarkInput,
  "adAccountId" | "campaignId" | "platform" | "currency" | "requireApproval" | "createdBy"
>;

/** A run of complete days that passed every benchmark filter. */
export type WindowCandidate = {
  start: string;
  end: string;
  rows: CampaignMetricRow[];
  results: number;
  spend: number;
  primaryValue: number;
};
