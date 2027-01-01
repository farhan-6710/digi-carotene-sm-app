import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ProjectPostsSection } from "@/components/projects/ProjectPostsSection";
import { ProjectSocialsFormSheet } from "@/components/projects/ProjectSocialsFormSheet";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { SocialMediaProjectFormSheet } from "@/components/projects/SocialMediaProjectFormSheet";
import { SocialMediaProjectHero } from "@/components/projects/SocialMediaProjectHero";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchProjectDetail } from "@/services/projects/projectDetailService";
import { deleteProject } from "@/services/projects/projectsService";
import { isOwnProject } from "@/utils/projects/isOwnProject";
import { goBack } from "@/utils/shared/goBack";

const back = { to: PROJECTS_PATH, label: "Back to social media projects" };

// One social media project: how the month goes, its posts and tasks, and its details
export function SocialMediaProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamMemberId } = useAuth();
  const { can, getScope } = usePermission();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Fetch the project with its posts and team members
  const detail = useQuery({
    queryKey: QUERY_KEYS.SM_PROJECT(projectId),
    queryFn: () => fetchProjectDetail(projectId),
  });
  const project = detail.data?.project;
  const error = detail.error?.message;

  if (detail.isPending) return <DetailPageSkeleton back={back} hasPicture />;

  // A task can make a project readable for someone who does not work on it. This page is only for its own people
  const canViewProject = project && (getScope("projects.read") === "all" || isOwnProject(project, teamMemberId));

  if (!canViewProject) {
    return (
      <PageContent>
        <PageHeader heading="Project" back={back} />
        <DetailPageProblem error={detail.error} name="project" onRetry={() => void detail.refetch()} />
      </PageContent>
    );
  }

  const { posts } = detail.data;
  const EditSheet = can("projects.update", project) ? SocialMediaProjectFormSheet : ProjectSocialsFormSheet;
  const canSeePosts = can("posts.read");

  return (
    <PageContent className="space-y-5">
      <SocialMediaProjectHero
        project={project}
        posts={canSeePosts ? posts : null}
        back={back}
        onEdit={() => setIsFormOpen(true)}
        onDelete={() => setIsDeleteOpen(true)}
      />

      {error ? <ErrorBanner message={error} onRetry={() => void detail.refetch()} /> : null}

      <DetailColumns side={<ProjectDetailsCard project={project} teamMembers={detail.data.teamMembers} />}>
        <ProjectTabs
          posts={canSeePosts ? <ProjectPostsSection posts={posts} /> : null}
          tasks={can("tasks.read") ? <ProjectTasksSection projectId={project.id} projectKind="sm" /> : null}
        />
      </DetailColumns>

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
