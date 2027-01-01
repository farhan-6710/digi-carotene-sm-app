import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { ClientPostsTable } from "@/components/client-portal/ClientPostsTable";
import { ClientProjectHero } from "@/components/client-portal/ClientProjectHero";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { PageContent } from "@/components/layout/PageContent";
import { NextPost } from "@/components/projects/NextPost";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { ProjectResultsButtons } from "@/components/projects/ProjectResultsButtons";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useAccountsOfClient } from "@/hooks/results/shared/useAccountsOfClient";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import { fetchClientTasks } from "@/services/tasks/taskPageService";
import { filterPostsByDateRange } from "@/utils/posts/filterPostsByDateRange";
import { isTaskOfProject } from "@/utils/projects/isTaskOfProject";
import { getDaysOfMonth } from "@/utils/projects/monthProgress";
import { nextPostsFirst } from "@/utils/projects/nextPostsFirst";
import { buildProjectAdsPath, buildProjectSocialMediaPath } from "@/utils/projects/projectResultsPaths";
import { buildPostNumbers } from "@/utils/projects/projectNumbers";

const NO_POSTS = [];
const NO_TASKS = [];
const back = { to: CLIENT_PROJECTS_PATH, label: "Back to projects" };

// One social media project of the client: how this month goes and what is next, its posts and tasks, and its details
export function ClientSocialMediaProjectDetailPage() {
  const { projectId } = useParams();
  const { clientId } = useAuth();

  // Fetch the project with its posts and team members, and the tasks of the client
  const detail = useQuery({
    queryKey: QUERY_KEYS.SM_PROJECT(projectId),
    queryFn: () => fetchProjectDetail(projectId),
  });
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const project = detail.data?.project;
  const posts = detail.data?.posts ?? NO_POSTS;
  const teamMembers = detail.data?.teamMembers;
  const error = detail.error?.message;

  const { organic, ads, hasOrganic, hasAds } =
    useAccountsOfClient(clientId);
  const socialMediaHref = hasOrganic
    ? buildProjectSocialMediaPath("client", organic[0].id)
    : undefined;
  const adsHref = hasAds
    ? buildProjectAdsPath("client", ads[0].id)
    : undefined;
  const { range, periodLabel, periodProps } = usePeriod();
  const shownPosts = range ? filterPostsByDateRange(posts, range) : posts;

  if (detail.isPending || tasksQuery.isPending) return <DetailPageSkeleton back={back} hasPicture />;

  if (!project || !clientId || project.client_id !== clientId) {
    return (
      <PageContent>
        <PageHeader heading="Project" back={back} />
        <DetailPageProblem error={detail.error} name="project" onRetry={() => void detail.refetch()} />
      </PageContent>
    );
  }

  const { from, to } = getDaysOfMonth(new Date());
  const monthPosts = posts.filter((post) => post.to_be_posted_date >= from && post.to_be_posted_date <= to);
  const tasks = (tasksQuery.data ?? NO_TASKS).filter((task) => isTaskOfProject(task, project.id));

  return (
    <PageContent className="space-y-5">
      <ClientProjectHero
        project={project}
        eyebrow="Social media"
        back={back}
        actions={<ProjectResultsButtons socialMediaHref={socialMediaHref} adsHref={adsHref} />}
        hasDueDate
        numbers={buildPostNumbers(monthPosts, "This month")}
        tasks={tasks}
        nextStep={<NextPost posts={posts} />}
      />
      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}
      <DetailColumns side={<ProjectDetailsCard project={project} teamMembers={teamMembers} />}>
        <ProjectTabs
          posts={
            <FadeInOnChange tab={periodLabel}>
              <ClientPostsTable posts={nextPostsFirst(shownPosts)} emptyMessage="No posts in this period." />
            </FadeInOnChange>
          }
          tasks={<ClientProjectTasksSection projectId={project.id} />}
          postsPeriod={<PeriodPicker {...periodProps} size="default" />}
        />
      </DetailColumns>
    </PageContent>
  );
}
