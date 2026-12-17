import type { CampaignDetailTabId, CampaignPlaceholderTabId } from "@/features/growth-and-analytics/constants/learning/campaignDetailTabs";
import type { ReactNode } from "react";
import type { BenchmarkValues, CampaignBenchmark, CampaignKpiKey, DateWindow, LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignLearningView, KpiCardView } from "@/features/growth-and-analytics/types/learning";
import type { BenchmarkControls, LearningState } from "@/features/growth-and-analytics/types/learningHooks";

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

export type LearningPageLayoutProps = {
  learning: LearningState;
  /** Left out for an ad, which has no saved benchmark. */
  benchmark?: BenchmarkControls;
  tabs: ReactNode;
  backPath: string;
  /** Back link text while loading or when nothing is found. */
  backLabel: string;
  notFoundMessage: string;
  /** Last part of the description, such as the status. */
  detail?: string;
};

export type LearningKpiCardsProps = {
  kpis: KpiCardView[];
  currencyCode: string;
  selectedKey: CampaignKpiKey;
  onSelect: (key: CampaignKpiKey) => void;
};

export type LearningStaleDataBannerProps = {
  lastSyncedAt: string | null;
  isStale: boolean;
  onRefetch?: () => void;
  refetchDisabled?: boolean;
};

export type CampaignTabComingSoonProps = {
  tab: CampaignPlaceholderTabId;
};

export type BenchmarkHistorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adAccountId: string;
  entityId: string;
  level: LearningLevel;
};
