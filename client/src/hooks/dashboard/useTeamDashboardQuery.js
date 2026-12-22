import { useCallback, useMemo } from "react";

import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { useAuth } from "@/hooks/auth/useAuth";
import { PROJECT_COMMITMENTS_DASHBOARD_LIMIT } from "@/constants/projects/projectCommitments";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { buildProjectCommitmentRows } from "@/utils/projects/projectCommitmentsUtils";
import {
  TEAM_NEEDS_ATTENTION_LIMIT,
  TEAM_TODAYS_POSTS_LIMIT,
} from "@/constants/dashboard/teamDashboardPosts";
import { useNeedsAttentionRefresh } from "@/hooks/dashboard/useNeedsAttentionRefresh";
import { isPostOverdue } from "@/utils/dashboard/teamDashboardPostUtils";
import { buildTeamStatCards } from "@/utils/dashboard/teamStatsUtils";
import { mapPostsToTodaysPosts, withTodayPostStatus } from "@/utils/dashboard/teamTodaysPostsUtils";
import { fetchTeamDashboardPostsBundle } from "@/services/dashboard/dashboardService";
import { fetchTeamNeedsAttentionItems } from "@/services/dashboard/teamNeedsAttentionService";
import { fetchProjects } from "@/services/projects/projectsService";
import { useFetch } from "@/hooks/shared/useFetch";
import { formatDateFiltersLabel, resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

const EMPTY = {
  clients: [],
  teamMembers: [],
  projects: [],
  posts: [],
  todaysPosts: [],
  needsAttentionItems: [],
};

export function useTeamDashboardQuery(filter) {
  const { teamMemberId } = useAuth();

  const load = useCallback(async () => {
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
    (needsAttentionItems) => setData((current) => ({ ...current, needsAttentionItems })),
    [setData],
  );
  useNeedsAttentionRefresh(teamMemberId, setNeedsAttentionItems);

  const updateTodayPostStatus = useCallback(
    (postId, status) => {
      const now = new Date();
      setData((current) => ({
        ...current,
        todaysPosts: current.todaysPosts.map((item) => (item.id === postId ? withTodayPostStatus(item, status, now) : item)),
      }));
    },
    [setData],
  );

  const statCards = useMemo(() => {
    const range = resolveDateFiltersRange(filter);
    const scopedPosts = range ? filterPostsByDateRange(data.posts, range) : data.posts;
    return buildTeamStatCards({
      clientsCount: data.clients.filter((client) => client.is_active).length,
      teamMembersCount: data.teamMembers.length,
      totalPostsCount: scopedPosts.length,
      duePostsCount: scopedPosts.filter((post) => post.status !== "posted" && isPostOverdue(post)).length,
      periodLabel: formatDateFiltersLabel(filter),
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
