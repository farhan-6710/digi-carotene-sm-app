import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { FolderKanban } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ProjectPostsSection } from "@/components/projects/ProjectPostsSection";
import { ProjectSocialsFormSheet } from "@/components/projects/ProjectSocialsFormSheet";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { ProjectTitleLine } from "@/components/projects/ProjectTitleLine";
import { SocialMediaProjectActions } from "@/components/projects/SocialMediaProjectActions";
import { SocialMediaProjectFormSheet } from "@/components/projects/SocialMediaProjectFormSheet";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { StatsCards } from "@/components/shared/StatsCards";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import { deleteProject } from "@/services/projects/projectsService";
import { buildMonthCards } from "@/utils/projects/projectNumbers";
import { goBack } from "@/utils/shared/goBack";

const back = { to: PROJECTS_PATH, label: "Back to social media projects" };

// One social media project: how the month goes, its posts, tasks and chat, and its details
export function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamMemberId } = useAuth();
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

  if (detail.isPending) return <DetailPageSkeleton back={back} hasFacts={false} hasPicture hasNumbers />;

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
        picture={<RecordPicture icon={FolderKanban} />}
        heading={project.project_name}
        description={<ProjectTitleLine project={project} />}
        back={back}
        oneSmallAction
        actions={
          <SocialMediaProjectActions
            project={project}
            onEdit={() => setIsFormOpen(true)}
            onDelete={() => setIsDeleteOpen(true)}
          />
        }
      />

      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}

      {canSeePosts ? <StatsCards cards={buildMonthCards(project, posts, new Date())} /> : null}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <ProjectTabs
          project={project}
          teamMembers={detail.data.teamMembers}
          posts={canSeePosts ? <ProjectPostsSection project={project} posts={posts} /> : null}
          tasks={can("tasks.read") ? <ProjectTasksSection projectId={project.id} projectKind="sm" /> : null}
        />
        <ProjectDetailsCard project={project} teamMembers={detail.data.teamMembers} />
      </div>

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
