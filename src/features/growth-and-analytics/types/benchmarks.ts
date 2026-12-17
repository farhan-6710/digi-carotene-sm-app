import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";

/** Learning tabs with saved benchmarks. Ads have no benchmark of their own. */
export type LearningLevel = "campaign" | "adset";

export type KpiDirection = "lower" | "higher";

export type BenchmarkMode = "auto" | "manual" | "client_target";

export type BenchmarkMethod = "top3" | "best" | "p80";

export type BenchmarkStatus =
  | "active"
  | "pending"
  | "suggested"
  | "superseded"
  | "rejected";

export type CampaignKpiKey =
  | "cost_per_result"
  | "results_per_day"
  | "ctr"
  | "cpm"
  | "frequency"
  | "roas"
  | "conversion_rate"
  | "search_impression_share";

export type CampaignKpiConfig = {
  id: string;
  adAccountId: string;
  campaignId: string;
  primaryKpi: CampaignKpiKey;
  primaryDirection: KpiDirection;
  secondaryKpis: CampaignKpiKey[];
  minResults: number;
  qualifiedCallSeconds: number;
  lastGoalChangeAt: string | null;
};

/** KPI targets. Frequency uses an ideal band via frequency_min / frequency_max. */
export type BenchmarkValues = Partial<Record<CampaignKpiKey, number>> & {
  frequency_min?: number;
  frequency_max?: number;
};

export type DateWindow = { start: string; end: string };

export type CampaignBenchmark = {
  id: string;
  adAccountId: string;
  campaignId: string;
  platform: AdAccountKind;
  mode: BenchmarkMode;
  method: BenchmarkMethod | null;
  windowDays: number | null;
  lookbackDays: number | null;
  minResults: number | null;
  values: BenchmarkValues;
  lockedKpis: CampaignKpiKey[];
  editedKpis: CampaignKpiKey[];
  bestWindows: DateWindow[];
  eligibleWindows: number;
  excluded: Record<string, number>;
  attributionSetting: string | null;
  currency: string;
  reason: string | null;
  agreedWith: string | null;
  agreedOn: string | null;
  status: BenchmarkStatus;
  autoAdvance: boolean;
  suggestUpdates: boolean;
  needsReview: boolean;
  createdBy: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  supersededAt: string | null;
  newBestDismissedUntil: string | null;
  createdAt: string;
};

export type SaveBenchmarkInput = {
  adAccountId: string;
  campaignId: string;
  platform: AdAccountKind;
  mode: BenchmarkMode;
  method?: BenchmarkMethod | null;
  windowDays?: number | null;
  lookbackDays?: number | null;
  minResults?: number | null;
  values: BenchmarkValues;
  lockedKpis?: CampaignKpiKey[];
  editedKpis?: CampaignKpiKey[];
  bestWindows?: DateWindow[];
  eligibleWindows?: number;
  excluded?: Record<string, number>;
  currency: string;
  reason?: string | null;
  agreedWith?: string | null;
  agreedOn?: string | null;
  autoAdvance?: boolean;
  suggestUpdates?: boolean;
  requireApproval: boolean;
  createdBy?: string | null;
};

export type AutoBenchmarkPreview = {
  status: "ok" | "insufficient_data";
  values: BenchmarkValues;
  windows: DateWindow[];
  eligible: number;
  excluded: Record<string, number>;
  method: BenchmarkMethod;
};
