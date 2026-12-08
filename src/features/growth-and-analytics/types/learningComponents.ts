import type { CampaignDetailTabId } from "@/features/growth-and-analytics/constants/learning/campaignDetailTabs";

import type { ReactNode } from "react";

import type {
  BenchmarkValues,
  CampaignBenchmark,
  CampaignKpiKey,
  DateWindow,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignLearningView } from "@/features/growth-and-analytics/types/learning";

export type LearningRangeBarProps = {
  rangeNote: string;
  rangeDays: number;
  onRangeDaysChange: (days: number) => void;
};

export type LearningKpiSectionProps = {
  view: CampaignLearningView;
  rangeDays: number;
  onRangeDaysChange: (days: number) => void;
  chartKpi: CampaignKpiKey;
  onChartKpiChange: (key: CampaignKpiKey) => void;
};

export type LearningNotFoundProps = {
  backButton: ReactNode;
  message: string;
};

export type LearningPerformanceChartProps = {
  points: Array<{ date: string; value: number | null }>;
  chartKpi: CampaignKpiKey;
  benchmark: CampaignBenchmark | null;
  /** Used when no benchmark is saved. */
  fallbackValues?: BenchmarkValues | null;
  currencyCode?: string;
};

export type LearningChartReferencesInput = {
  windows: DateWindow[];
  freqRange: { min: number; max: number } | null;
  benchmarkValue: number | null;
  usingDefault: boolean;
};

export type LearningBenchmarkStripProps = {
  view: CampaignLearningView;
  canApprove: boolean;
  onEdit?: () => void;
  onHistory?: () => void;
  onApprove: () => void;
  onReject: () => void;
  onDismissNewBest: () => void;
};

export type CampaignDetailTabsProps = {
  campaignId: string;
  adAccountId: string;
  active: CampaignDetailTabId;
};

type DetailTabId = "overview" | "learning";

export type AdsetDetailTabsProps = { campaignId: string; adsetId: string; adAccountId: string; active: DetailTabId };

export type AdDetailTabsProps = AdsetDetailTabsProps & { adId: string };
