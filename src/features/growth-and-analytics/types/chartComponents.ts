import type { ReactNode } from "react";

import type { ContentPostRow, DailyMetricRow } from "@/features/growth-and-analytics/types/content";
import type {
  CategoryDatum,
  LabeledValue,
  SpendPoint,
  SpendTrendGranularity,
} from "@/features/growth-and-analytics/types/types";

export type GrowthChartCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
  children: ReactNode;
};

export type GrowthPostsDataChartProps = {
  title: string;
  description?: string;
  rows: DailyMetricRow[];
};

export type GrowthBarChartProps = {
  title: string;
  description?: string;
  data: LabeledValue[];
  color?: string;
  emptyMessage?: string;
};

export type GrowthDonutChartProps = {
  title: string;
  description?: string;
  data: CategoryDatum[];
  centerLabel?: string;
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
