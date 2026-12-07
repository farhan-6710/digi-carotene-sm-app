import type { StatusKey } from "@/features/posts-management/types/types";
import type { ChartConfig } from "@/shared/ui/chart";
import type { TeamWorkSheetTabId } from "@/features/team-dashboard/constants/teamWorkSheet";
import type {
  PublishingComparisonPoint,
  TeamDashboardPostItem,
  TeamNeedsAttentionItem,
  TeamTodaysPostItem,
} from "@/features/team-dashboard/types/types";

export type TeamDashboardPostListProps = {
  title: string;
  items: TeamDashboardPostItem[];
  isLoading: boolean;
  error: string | null;
  emptyMessage: string;
  onStatusChange: (postId: string, status: StatusKey) => void;
  updatingPostId: string | null;
};

export type TeamDashboardPostRowProps = {
  row: TeamDashboardPostItem;
  onStatusChange: (postId: string, status: StatusKey) => void;
  isUpdating: boolean;
};

export type TeamTodaysPostsProps = {
  items: TeamTodaysPostItem[];
  isLoading: boolean;
  error: string | null;
  updatingPostId: string | null;
  onStatusChange: (postId: string, status: StatusKey) => void;
};

export type TeamNeedsAttentionListProps = {
  items: TeamNeedsAttentionItem[];
  isLoading: boolean;
  error: string | null;
};

export type TeamNeedsAttentionRowProps = {
  row: TeamNeedsAttentionItem;
};

export type TeamNeedsAttentionProps = {
  items: TeamNeedsAttentionItem[];
  isLoading: boolean;
  error: string | null;
};

export type TeamWorkSheetTabBarProps = {
  tabs: TeamWorkSheetTabId[];
  value: TeamWorkSheetTabId;
  onChange: (tab: TeamWorkSheetTabId) => void;
};

export type TeamPostingGrowthBadgeProps = {
  label: string;
  isUp: boolean;
};

export type TeamPostingAreaChartProps = {
  points: PublishingComparisonPoint[];
  config: ChartConfig;
};
