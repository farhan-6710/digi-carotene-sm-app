import { useMemo, useState } from "react";

import { filterPostsByDateRange } from "@/features/analytics/utils/analyticsFilterUtils";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useGrowthAccountsByClientId } from "@/features/growth-and-analytics/hooks/shared/useGrowthAccountsByClientId";
import { usePostDialog } from "@/features/posts-management/hooks/usePostDialog";
import { useProjectDetailQuery } from "@/features/sm-projects/hooks/useProjectDetailQuery";
import { useProjectDialog } from "@/features/sm-projects/hooks/useProjectDialog";
import {
  buildProjectCampaignAnalyticsPath,
  buildProjectContentPerformancePath,
} from "@/features/sm-projects/utils/projectGrowthPaths";
import { buildProjectPostStats } from "@/features/sm-projects/utils/projectPostStatsUtils";
import { canGenerateShareLink } from "@/features/share/utils/shareAccess";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { resolveDateFiltersTwoRange } from "@/shared/utils/dateFiltersTwoUtils";

/** Data, filters, dialogs and permissions for the SM project detail page. */
export function useProjectDetailPage(projectId: string) {
  const { can, canFullyEditProject, canEditProjectSocials, seesAllProjects } = usePermissions();
  const { teamRole, teamMemberId } = useAuth();
  const [dialogError, setDialogError] = useState<string | null>(null);
  const query = useProjectDetailQuery(projectId);
  const { project, posts, reload } = query;
  const { organic, ads, hasOrganic, hasAds } = useGrowthAccountsByClientId(project?.client_id);
  const { filter, dateFilterProps } = useDateFiltersTwo();
  const dateFilteredPosts = useMemo(() => {
    const range = resolveDateFiltersTwoRange(filter);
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
