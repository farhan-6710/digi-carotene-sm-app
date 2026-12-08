import type { ReactNode } from "react";

import type { Post } from "@/features/posts-management/types/types";
import type { TeamMember } from "@/features/team-management/types/types";
import type { DateFiltersTwoProps } from "@/shared/types/formControls";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type { ProjectPostStats } from "@/features/sm-projects/utils/projectPostStatsUtils";

export type ProjectTeamMemberAvatarsProps = {
  members: Pick<TeamMember, "id" | "member_name">[];
};

export type ProjectProfileCardProps = {
  project: ProjectListItem;
  postStats: ProjectPostStats;
  teamMembers: Pick<TeamMember, "id" | "member_name">[];
  hideClientLink?: boolean;
  /** Edit / share / Growth links in the card header. */
  actions?: ReactNode;
};

export type ProjectGrowthNavButtonsProps = {
  contentPerformanceHref?: string;
  campaignAnalyticsHref?: string;
};

export type ProjectPostsTableProps = {
  posts: Post[];
  isLoading: boolean;
  canDelete?: boolean;
  /** When set, shows Add Post in the section header (same pattern as project tasks). */
  addPostHref?: string;
  reload?: () => Promise<void>;
  onOpenPost?: (post: Post) => void;
  onEditPost?: (post: Post) => void;
};

export type ProjectPostsTableRowProps = {
  post: Post;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (postId: string) => void;
  onOpenPost?: (post: Post) => void;
  onEditPost?: (post: Post) => void;
};


export type ProjectDetailHeaderActionsProps = {
  dateFilterProps: DateFiltersTwoProps;
};

export type ProjectDetailActionsProps = ProjectGrowthNavButtonsProps & {
  projectId: string;
  canEditProject: boolean;
  editProjectLabel: string;
  canShare: boolean;
  onEditProject: () => void;
};
