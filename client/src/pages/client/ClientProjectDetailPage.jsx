import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { ProjectChatSection } from "@/components/chat/ProjectChatSection";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { ProjectGrowthNavButtons } from "@/components/projects/ProjectGrowthNavButtons";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { ProjectProfileCard } from "@/components/projects/ProjectProfileCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import {
  buildProjectCampaignAnalyticsPath,
  buildProjectContentPerformancePath,
} from "@/utils/projects/projectGrowthPaths";
import { buildProjectPostStats } from "@/utils/projects/projectPostStatsUtils";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { useDateFilters } from "@/hooks/shared/useDateFilters";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

const NO_POSTS = [];

export function ClientProjectDetailPage() {
  const { projectId } = useParams();
  const { clientId } = useAuth();

  // Fetch the project with its posts and team members
  const detail = useQuery({
    queryKey: QUERY_KEYS.SM_PROJECT(projectId),
    queryFn: () => fetchProjectDetail(projectId),
  });
  const project = detail.data?.project;
  const posts = detail.data?.posts ?? NO_POSTS;
  const teamMembers = detail.data?.teamMembers;
  const error = detail.error?.message;

  const { organic, ads, hasOrganic, hasAds } =
    useGrowthAccountsByClientId(clientId);
  const contentPerformanceHref = hasOrganic
    ? buildProjectContentPerformancePath("client", organic[0].id)
    : undefined;
  const campaignAnalyticsHref = hasAds
    ? buildProjectCampaignAnalyticsPath("client", ads[0].id)
    : undefined;
  const { filter, dateFilterProps } = useDateFilters();
  const belongsToClient = Boolean(
    project && clientId && project.client_id === clientId,
  );
  const dateFilteredPosts = useMemo(() => {
    const range = resolveDateFiltersRange(filter);
    return range ? filterPostsByDateRange(posts, range) : posts;
  }, [filter, posts]);
  const postStats = useMemo(
    () => buildProjectPostStats(dateFilteredPosts),
    [dateFilteredPosts],
  );

  if (detail.isPending) {
    return <DetailPageLoading backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />} />;
  }

  if (!project || !belongsToClient) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={() => void detail.refetch()} />
      </section>
    );
  }

  return (
    <PageContent>
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />
        <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
          <DateFilters {...dateFilterProps} />
        </TableFilters>
      </div>
      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}
      <ProjectProfileCard
        project={project}
        postStats={postStats}
        teamMembers={teamMembers}
        hideClientLink
        actions={
          <ProjectGrowthNavButtons
            contentPerformanceHref={contentPerformanceHref}
            campaignAnalyticsHref={campaignAnalyticsHref}
          />
        }
      />
      <ProjectPostsTable posts={dateFilteredPosts} isLoading={false} />
      <ClientProjectTasksSection projectId={project.id} />
      <ProjectChatSection project={project} teamMembers={teamMembers} />
    </PageContent>
  );
}
