import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { FolderKanban } from "lucide-react";
import { useParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { ClientPostsTable } from "@/components/client-portal/ClientPostsTable";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { filterPostsByDateRange } from "@/utils/posts/filterPostsByDateRange";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { ProjectGrowthNavButtons } from "@/components/projects/ProjectGrowthNavButtons";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import {
  buildProjectAdsPath,
  buildProjectSocialMediaPath,
} from "@/utils/projects/projectGrowthPaths";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { groupClientPosts } from "@/utils/client-portal/clientPosts";
import { buildPostCards } from "@/utils/projects/projectNumbers";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { usePeriod } from "@/hooks/shared/usePeriod";

const NO_POSTS = [];
const back = { to: CLIENT_PROJECTS_PATH, label: "Back to projects" };

// One social media project of the client: its post counts, posts, tasks and chat, and its details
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
  const socialMediaHref = hasOrganic
    ? buildProjectSocialMediaPath("client", organic[0].id)
    : undefined;
  const adsHref = hasAds
    ? buildProjectAdsPath("client", ads[0].id)
    : undefined;
  const { range, periodProps } = usePeriod();
  const dateFilteredPosts = useMemo(() => (range ? filterPostsByDateRange(posts, range) : posts), [range, posts]);

  if (detail.isPending) return <DetailPageSkeleton back={back} hasFacts={false} hasPicture hasNumbers />;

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
        picture={<RecordPicture icon={FolderKanban} />}
        heading={project.project_name}
        description={<ProjectStatusLabel project={project} />}
        back={back}
        oneSmallAction
        actions={
          <>
            <ProjectGrowthNavButtons
              socialMediaHref={socialMediaHref}
              adsHref={adsHref}
            />
            <div className="max-sm:hidden">
              <PeriodPicker {...periodProps} size="default" />
            </div>
          </>
        }
      />
      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}
      {/* On a phone the period does not fit beside the title, so it stands above the numbers it changes */}
      <FadeIn className="sm:hidden">
        <PeriodPicker {...periodProps} size="default" />
      </FadeIn>
      <StatsCards cards={buildPostCards(dateFilteredPosts)} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <ProjectTabs
          project={project}
          teamMembers={teamMembers}
          posts={<ClientPostsTable posts={groupClientPosts(dateFilteredPosts).all} emptyMessage="No posts in this period." />}
          tasks={<ClientProjectTasksSection projectId={project.id} />}
        />
        <ProjectDetailsCard project={project} teamMembers={teamMembers} />
      </div>
    </PageContent>
  );
}
