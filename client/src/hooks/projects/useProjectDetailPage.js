import { useMemo, useState } from "react";

import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { useAuth } from "@/hooks/auth/useAuth";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { usePostDialog } from "@/hooks/posts/usePostDialog";
import { useProjectDetailQuery } from "@/hooks/projects/useProjectDetailQuery";
import { useProjectDialog } from "@/hooks/projects/useProjectDialog";
import {
  buildProjectCampaignAnalyticsPath,
  buildProjectContentPerformancePath,
} from "@/utils/projects/projectGrowthPaths";
import { buildProjectPostStats } from "@/utils/projects/projectPostStatsUtils";
import { canGenerateShareLink } from "@/utils/share/shareAccess";
import { useDateFilters } from "@/hooks/shared/useDateFilters";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

/** Data, filters, dialogs and permissions for the SM project detail page. */
export function useProjectDetailPage(projectId) {
  const { can, canFullyEditProject, canEditProjectSocials, seesAllProjects } = usePermissions();
  const { teamRole, teamMemberId } = useAuth();
  const [dialogError, setDialogError] = useState(null);
  const query = useProjectDetailQuery(projectId);
  const { project, posts, reload } = query;
  const { organic, ads, hasOrganic, hasAds } = useGrowthAccountsByClientId(project?.client_id);
  const { filter, dateFilterProps } = useDateFilters();
  const dateFilteredPosts = useMemo(() => {
    const range = resolveDateFiltersRange(filter);
    return range ? filterPostsByDateRange(posts, range) : posts;
  }, [filter, posts]);
  const postStats = useMemo(() => buildProjectPostStats(dateFilteredPosts), [dateFilteredPosts]);
  const postDialog = usePostDialog({ slots: [], reload, setError: setDialogError });
  const projectDialog = useProjectDialog({ reload, setError: setDialogError });

  const canViewProject =
    !project ||
    seesAllProjects ||
    (teamMemberId != null &&
      (project.manager_id === teamMemberId ||
        (project.team_member_ids ?? []).includes(teamMemberId)));

  return {
    ...query,
    dialogError,
    dateFilterProps,
    dateFilteredPosts,
    postStats,
    postDialog,
    projectDialog,
    canViewProject,
    contentPerformanceHref: hasOrganic
      ? buildProjectContentPerformancePath("team", organic[0].id)
      : undefined,
    campaignAnalyticsHref: hasAds ? buildProjectCampaignAnalyticsPath("team", ads[0].id) : undefined,
    canShare: canGenerateShareLink(teamRole, teamMemberId, project?.manager_id),
    canCreatePosts: can("posts.create"),
    canReadPosts: can("posts.read"),
    canUpdatePosts: can("posts.update"),
    canDeletePosts: can("posts.delete"),
    canReadTasks: can("tasks.read"),
    showProjectEdit: canEditProjectSocials,
    socialsOnlyEdit: canEditProjectSocials && !canFullyEditProject,
  };
}
