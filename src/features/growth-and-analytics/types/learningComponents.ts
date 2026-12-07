import type {
  CampaignChangeCategory,
  CampaignChangeRow,
} from "@/features/growth-and-analytics/types/campaignChanges";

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

export type ChangeCategoryFieldProps = {
  id: string;
  value: CampaignChangeCategory;
  onChange: (value: CampaignChangeCategory) => void;
};

export type ChangeDrawerFooterProps = {
  onCancel: () => void;
  onSave: () => void;
  saveLabel: string;
};

export type ExpectedImpactFieldsProps = {
  kpi: string;
  onKpiChange: (value: string) => void;
  direction: string;
  onDirectionChange: (value: string) => void;
  byPercent: string;
  onByPercentChange: (value: string) => void;
  withinDays: string;
  onWithinDaysChange: (value: string) => void;
};

export type ExplainChangeDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: CampaignChangeRow | null;
  campaignName: string;
};

export type LogPlannedChangeDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignName: string;
};

export type CampaignChangesFiltersProps = {
  range: string;
  category: string;
  status: string;
  madeBy: string;
  onRangeChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onMadeByChange: (value: string) => void;
  onLogPlanned: () => void;
};

export type CampaignChangesTableProps = {
  rows: CampaignChangeRow[];
  onExplain: (row: CampaignChangeRow) => void;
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
