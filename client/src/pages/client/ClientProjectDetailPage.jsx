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
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { usePeriod } from "@/hooks/shared/usePeriod";

const NO_POSTS = [];
const back = { to: CLIENT_PROJECTS_PATH, label: "Back to projects" };

// One social media project of the client: profile with post counts, posts, tasks and chat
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
  const { range, periodProps } = usePeriod();
  const dateFilteredPosts = useMemo(() => (range ? filterPostsByDateRange(posts, range) : posts), [range, posts]);
  const postStats = useMemo(
    () => buildProjectPostStats(dateFilteredPosts),
    [dateFilteredPosts],
  );

  if (detail.isPending) return <DetailPageSkeleton back={back} />;

  if (!project || !clientId || project.client_id !== clientId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Project" back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={() => void detail.refetch()} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        back={back}
        actions={
          <>
            <ProjectGrowthNavButtons
              contentPerformanceHref={contentPerformanceHref}
              campaignAnalyticsHref={campaignAnalyticsHref}
            />
            <PeriodPicker {...periodProps} />
          </>
        }
      />
      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}
      <ProjectProfileCard
        project={project}
        postStats={postStats}
        teamMembers={teamMembers}
        hideClientLink
      />
      <ProjectPostsTable posts={dateFilteredPosts} />
      <ClientProjectTasksSection projectId={project.id} />
      <ProjectChatSection key={project.id} project={project} teamMembers={teamMembers} />
    </PageContent>
  );
}
