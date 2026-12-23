import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProjectChatSection } from "@/components/chat/ProjectChatSection";
import { PageContent } from "@/components/layout/PageContent";
import { ProjectDetailActions } from "@/components/projects/ProjectDetailActions";
import { ProjectFormDialog } from "@/components/projects/ProjectFormDialog";
import { ProjectPostsSection } from "@/components/projects/ProjectPostsSection";
import { ProjectProfileCard } from "@/components/projects/ProjectProfileCard";
import { ProjectSocialsDialog } from "@/components/projects/ProjectSocialsDialog";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { buildProjectPostStats } from "@/utils/projects/projectPostStatsUtils";
import { goBack } from "@/utils/shared/goBack";

const NO_POSTS = [];

const back = { to: PROJECTS_MANAGEMENT_PATH, label: "Back to SM projects" };

// One social media project: profile with post counts, posts, tasks and chat
export function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamMemberId } = useAuth();
  const { can, canFullyEditProject, canEditProjectSocials, seesAllProjects } = usePermissions();
  const { range, periodProps } = usePeriod();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the project with its posts and team members
  const detail = useQuery({
    queryKey: QUERY_KEYS.SM_PROJECT(projectId),
    queryFn: () => fetchProjectDetail(projectId),
  });
  const project = detail.data?.project;
  const posts = detail.data?.posts ?? NO_POSTS;
  const error = detail.error?.message;

  // The posts in the chosen period
  const shownPosts = useMemo(() => (range ? filterPostsByDateRange(posts, range) : posts), [range, posts]);

  if (detail.isPending) {
    return <DetailPageSkeleton back={back} />;
  }

  // A task can make a project readable for someone who does not work on it. This page is only for its own people
  const canViewProject =
    project &&
    (seesAllProjects ||
      (teamMemberId && (project.manager_id === teamMemberId || project.team_member_ids.includes(teamMemberId))));

  if (!canViewProject) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Project" back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={() => void detail.refetch()} />
      </section>
    );
  }

  const EditDialog = canFullyEditProject ? ProjectFormDialog : ProjectSocialsDialog;

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        back={back}
        actions={
          <>
            <ProjectDetailActions project={project} onEdit={() => setIsFormOpen(true)} />
            <PeriodPicker {...periodProps} />
          </>
        }
      />

      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}

      <ProjectProfileCard
        project={project}
        postStats={buildProjectPostStats(shownPosts)}
        teamMembers={detail.data.teamMembers}
      />

      {can("posts.read") ? (
        <ProjectPostsSection project={project} posts={shownPosts} />
      ) : null}
      {can("tasks.read") ? <ProjectTasksSection projectId={project.id} projectKind="sm" /> : null}
      <ProjectChatSection key={project.id} project={project} teamMembers={detail.data.teamMembers} />

      {canEditProjectSocials ? (
        <EditDialog
          project={project}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onDeleted={() => goBack(navigate, location, PROJECTS_MANAGEMENT_PATH)}
        />
      ) : null}
    </PageContent>
  );
}
