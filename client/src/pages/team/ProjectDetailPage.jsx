import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { ProjectChatSection } from "@/components/chat/ProjectChatSection";
import { PageContent } from "@/components/layout/PageContent";
import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ProjectPostsSection } from "@/components/projects/ProjectPostsSection";
import { ProjectSocialsFormSheet } from "@/components/projects/ProjectSocialsFormSheet";
import { SocialMediaProjectActions } from "@/components/projects/SocialMediaProjectActions";
import { SocialMediaProjectFormSheet } from "@/components/projects/SocialMediaProjectFormSheet";
import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCards } from "@/components/shared/StatsCards";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { buildSharedProjectPath } from "@/constants/routes/shareRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import { deleteProject } from "@/services/projects/projectsService";
import { createProjectShareLink } from "@/services/share/shareService";
import { buildMonthCards } from "@/utils/projects/projectNumbers";
import { canGenerateShareLink } from "@/utils/share/shareAccess";
import { goBack } from "@/utils/shared/goBack";

const back = { to: PROJECTS_PATH, label: "Back to social media projects" };

// One social media project: its facts, how the month goes, posts, tasks and chat
export function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamRole, teamMemberId } = useAuth();
  const { can, canFullyEditProject, seesAllProjects } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Fetch the project with its posts and team members
  const detail = useQuery({
    queryKey: QUERY_KEYS.SM_PROJECT(projectId),
    queryFn: () => fetchProjectDetail(projectId),
  });
  const project = detail.data?.project;
  const error = detail.error?.message;

  if (detail.isPending) {
    return <DetailPageSkeleton back={back} hasNumbers />;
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

  const { posts } = detail.data;
  const EditSheet = canFullyEditProject ? SocialMediaProjectFormSheet : ProjectSocialsFormSheet;
  const canSeePosts = can("posts.read");

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        back={back}
        oneSmallAction
        actions={
          <SocialMediaProjectActions
            project={project}
            shareButton={
              <ShareLinkButton
                canShare={canGenerateShareLink(teamRole, teamMemberId, project.manager_id)}
                createShareLink={() => createProjectShareLink(project.id)}
                buildPath={buildSharedProjectPath}
              />
            }
            onEdit={() => setIsFormOpen(true)}
            onDelete={() => setIsDeleteOpen(true)}
          />
        }
      />

      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}

      <ProjectFacts project={project} teamMembers={detail.data.teamMembers} isTeamView />
      {canSeePosts ? <StatsCards cards={buildMonthCards(project, posts, new Date())} /> : null}
      {canSeePosts ? <ProjectPostsSection project={project} posts={posts} /> : null}
      <ProjectTasksSection projectId={project.id} projectKind="sm" />
      <ProjectChatSection key={project.id} project={project} teamMembers={detail.data.teamMembers} />

      <AnimatePresence>
        {isFormOpen ? <EditSheet project={project} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
      <DeleteProjectDialog
        project={project}
        deleteProject={deleteProject}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => goBack(navigate, location, PROJECTS_PATH)}
      />
    </PageContent>
  );
}
