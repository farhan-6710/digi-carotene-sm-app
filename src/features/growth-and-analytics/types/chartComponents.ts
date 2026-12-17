import type { ContentPostRow, DailyMetricRow } from "@/features/growth-and-analytics/types/content";
import type {
  SpendPoint,
  SpendTrendGranularity,
} from "@/features/growth-and-analytics/types/types";
import type { CategoryDatum, LabeledValue } from "@/shared/types/charts";

export type GrowthPostsDataChartProps = {
  title: string;
  description?: string;
  rows: DailyMetricRow[];
};

export type GrowthSpendChartProps = {
  title: string;
  description?: string;
  data: SpendPoint[];
  granularity: SpendTrendGranularity;
};

export type GrowthDashboardChartsProps = {
  isFacebook: boolean;
  postsDataRows: DailyMetricRow[];
  contentTypeSplit: CategoryDatum[];
};

export type GrowthContentPerformanceChartsProps = {
  isFacebook: boolean;
  typeSplit: CategoryDatum[];
  engagementByType: LabeledValue[];
  postRows: ContentPostRow[];
};
