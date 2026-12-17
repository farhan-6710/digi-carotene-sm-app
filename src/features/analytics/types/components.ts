import type { AnalyticsTabId } from "@/features/analytics/constants/analyticsTabs";
import type {
  AnalyticsDataset,
  EntityPostBreakdown,
  MonthlyTrendDatum,
  PostsTopClient,
} from "@/features/analytics/types/types";
import type { Post } from "@/features/posts-management/types/types";
import type { DateFiltersTwoFilterState, DateFiltersTwoProps } from "@/shared/types/formControls";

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

export type SessionActivityGraphProps = {
  posts: Post[];
};

export type PostsTopClientsTableProps = {
  clients: PostsTopClient[];
  isLoading?: boolean;
  dateFilterProps?: DateFiltersTwoProps;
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

export type AgencyAnalyticsSectionProps = {
  activeTab: AnalyticsTabId;
  filter: DateFiltersTwoFilterState;
  periodLabel: string;
};
