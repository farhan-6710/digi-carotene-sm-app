import { useCallback, useMemo } from "react";

import { filterPostsByDateRange } from "@/features/analytics/utils/analyticsFilterUtils";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { StatusKey } from "@/features/posts-management/types/types";
import { PROJECT_COMMITMENTS_DASHBOARD_LIMIT } from "@/features/sm-projects/constants/projectCommitments";
import { buildProjectDetailPath } from "@/features/sm-projects/constants/routes";
import { buildProjectCommitmentRows } from "@/features/sm-projects/utils/projectCommitmentsUtils";
import {
  TEAM_NEEDS_ATTENTION_LIMIT,
  TEAM_TODAYS_POSTS_LIMIT,
} from "@/features/team-dashboard/constants/teamDashboardPosts";
import { useNeedsAttentionRefresh } from "@/features/team-dashboard/hooks/useNeedsAttentionRefresh";
import type { TeamDashboardData, TeamNeedsAttentionItem } from "@/features/team-dashboard/types/types";
import { isPostOverdue } from "@/features/team-dashboard/utils/teamDashboardPostUtils";
import { buildTeamStatCards } from "@/features/team-dashboard/utils/teamStatsUtils";
import { mapPostsToTodaysPosts, withTodayPostStatus } from "@/features/team-dashboard/utils/teamTodaysPostsUtils";
import { fetchTeamDashboardPostsBundle } from "@/services/dashboard/dashboardService";
import { fetchTeamNeedsAttentionItems } from "@/services/dashboard/teamNeedsAttentionService";
import { fetchProjects } from "@/services/projects/projectsService";
import { useFetch } from "@/shared/hooks/useFetch";
import type { DateFiltersTwoFilterState } from "@/shared/types/formControls";
import { formatDateFiltersTwoLabel, resolveDateFiltersTwoRange } from "@/shared/utils/dateFiltersTwoUtils";

const EMPTY: TeamDashboardData = {
  clients: [],
  teamMembers: [],
  projects: [],
  posts: [],
  todaysPosts: [],
  needsAttentionItems: [],
};

export function useTeamDashboardQuery(filter: DateFiltersTwoFilterState) {
  const { teamMemberId } = useAuth();

  const load = useCallback(async (): Promise<TeamDashboardData> => {
    const [bundle, projects] = await Promise.all([fetchTeamDashboardPostsBundle(), fetchProjects()]);
    const attentionItems = teamMemberId ? await fetchTeamNeedsAttentionItems(teamMemberId) : [];
    return {
      clients: bundle.clients,
      teamMembers: bundle.teamMembers,
      projects,
      posts: bundle.posts,
      todaysPosts: mapPostsToTodaysPosts(bundle.todayPosts).slice(0, TEAM_TODAYS_POSTS_LIMIT),
      needsAttentionItems: attentionItems.slice(0, TEAM_NEEDS_ATTENTION_LIMIT),
    };
  }, [teamMemberId]);

  const { data, setData, isLoading, error, reload } = useFetch(load, EMPTY);

  const setNeedsAttentionItems = useCallback(
    (needsAttentionItems: TeamNeedsAttentionItem[]) => setData((current) => ({ ...current, needsAttentionItems })),
    [setData],
  );
  useNeedsAttentionRefresh(teamMemberId, setNeedsAttentionItems);

  const updateTodayPostStatus = useCallback(
    (postId: string, status: StatusKey) => {
      const now = new Date();
      setData((current) => ({
        ...current,
        todaysPosts: current.todaysPosts.map((item) => (item.id === postId ? withTodayPostStatus(item, status, now) : item)),
      }));
    },
    [setData],
  );

  const statCards = useMemo(() => {
    const range = resolveDateFiltersTwoRange(filter);
    const scopedPosts = range ? filterPostsByDateRange(data.posts, range) : data.posts;
    return buildTeamStatCards({
      clientsCount: data.clients.filter((client) => client.is_active).length,
      teamMembersCount: data.teamMembers.length,
      totalPostsCount: scopedPosts.length,
      duePostsCount: scopedPosts.filter((post) => post.status !== "posted" && isPostOverdue(post)).length,
      periodLabel: formatDateFiltersTwoLabel(filter),
    });
  }, [data.clients, data.posts, data.teamMembers, filter]);

  const projectCommitments = useMemo(
    () =>
      buildProjectCommitmentRows(
        data.projects.filter((project) => project.is_active),
        buildProjectDetailPath,
      ).slice(0, PROJECT_COMMITMENTS_DASHBOARD_LIMIT),
    [data.projects],
  );

  return {
    statCards,
    projectCommitments,
    todaysPosts: data.todaysPosts,
    needsAttentionItems: data.needsAttentionItems,
    isLoading,
    error,
    reload,
    updateTodayPostStatus,
  };
}
