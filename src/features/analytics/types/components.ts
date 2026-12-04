import type { ReactNode } from "react";

import type { AnalyticsTabId } from "@/features/analytics/constants/analyticsTabs";
import type {
  AnalyticsDataset,
  CategoryDatum,
  EntityPostBreakdown,
  LabeledValue,
  MonthlyTrendDatum,
  PostsTopClient,
  SalesDashboardMetrics,
} from "@/features/analytics/types/types";
import type { SalesLinkScope } from "@/features/analytics/utils/salesLeadLinks";
import type { Post } from "@/features/posts-management/types/types";
import type {
  DateFiltersTwoFilterState,
  DateFiltersTwoProps,
} from "@/shared/types/components";

export type AnalyticsTabNavProps = {
  tabs: readonly { id: AnalyticsTabId; label: string }[];
  activeTab: AnalyticsTabId;
  onTabChange: (tab: AnalyticsTabId) => void;
};

export type AnalyticsTabPanelProps = {
  activeTab: AnalyticsTabId;
  data: AnalyticsDataset;
  filteredPosts: Post[];
  filter: DateFiltersTwoFilterState;
  periodLabel: string;
  isLoading: boolean;
};

export type AnalyticsPanelProps = {
  data: AnalyticsDataset;
  filteredPosts: Post[];
  filter: DateFiltersTwoFilterState;
  periodLabel: string;
  isLoading: boolean;
};

export type PostsTopClientsTableProps = {
  clients: PostsTopClient[];
  isLoading?: boolean;
  dateFilterProps?: DateFiltersTwoProps;
};

export type ChartCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
  children: ReactNode;
};

export type CategoryDonutChartProps = {
  title: string;
  description?: string;
  data: CategoryDatum[];
  centerLabel?: string;
};

export type HorizontalBarChartProps = {
  title: string;
  description?: string;
  data: LabeledValue[];
  color?: string;
  emptyMessage?: string;
  /** Tooltip label for the bar value (default "Posts"). */
  valueLabel?: string;
  action?: ReactNode;
};

export type MonthlyTrendChartProps = {
  title: string;
  description?: string;
  data: MonthlyTrendDatum[];
};

export type AnalyticsBreakdownTableProps = {
  title: string;
  rows: EntityPostBreakdown[];
  isLoading?: boolean;
  emptyMessage?: string;
  nameHeader?: string;
};

// ─── Sales tab ───────────────────────────────────────────────────────────────

export type SalesTone = "default" | "good" | "bad";

export type SalesKpiTileProps = {
  label: string;
  value: string;
  hint?: string;
  tone?: SalesTone;
  href?: string;
};

export type SalesSectionProps = {
  metrics: SalesDashboardMetrics;
  scope: SalesLinkScope;
};

export type SalesRepTableProps = SalesSectionProps & {
  memberName: (id: string | null | undefined) => string;
};

export type SalesFilterBarProps = {
  ownerIds: string[];
  sources: string[];
  canViewTeam: boolean;
  ownerOptions: { value: string; label: string }[];
  sourceOptions: { value: string; label: string }[];
  onOwnerIdsChange: (ids: string[]) => void;
  onSourcesChange: (keys: string[]) => void;
};

export type SalesDashboardPanelProps = {
  filter: DateFiltersTwoFilterState;
  periodLabel: string;
};

export type AgencyAnalyticsSectionProps = {
  activeTab: AnalyticsTabId;
  filter: DateFiltersTwoFilterState;
  periodLabel: string;
};
