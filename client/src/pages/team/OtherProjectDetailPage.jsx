import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { OtherProjectFormSheet } from "@/components/projects/OtherProjectFormSheet";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ProjectTasksHero } from "@/components/projects/ProjectTasksHero";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { OTHER_PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { useProjectTasks } from "@/hooks/tasks/useProjectTasks";
import { deleteOtherProject, fetchOtherProject } from "@/services/projects/otherProjectsService";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: OTHER_PROJECTS_PATH, label: "Back to other projects" };

// One other project: when it is due and how its tasks go, the tasks, and its details
export function OtherProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermission();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Fetch the project and the tasks, then the people on its team
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.OTHER_PROJECT(projectId),
    queryFn: () => fetchOtherProject(projectId),
  });
  const tasks = useProjectTasks(projectId);
  const project = projectQuery.data;
  const teamIds = project?.team_member_ids ?? [];
  const team = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_NAMES(teamIds),
    queryFn: () => fetchTeamMembersByIds(teamIds),
  });

  const error = projectQuery.error?.message ?? team.error?.message;
  const reload = () => {
    void projectQuery.refetch();
    void team.refetch();
  };

  if (projectQuery.isPending || tasks.isLoading) return <DetailPageSkeleton back={back} hasPicture />;

  if (!project) {
    return (
      <PageContent>
        <PageHeader heading="Project" back={back} />
        <DetailPageProblem error={projectQuery.error ?? team.error} name="project" onRetry={reload} />
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      <ProjectTasksHero
        project={project}
        tasks={tasks.data}
        back={back}
        onEdit={() => setIsFormOpen(true)}
        onDelete={() => setIsDeleteOpen(true)}
      />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      <DetailColumns side={<ProjectDetailsCard project={project} teamMembers={team.data} />}>
        {can("tasks.read") ? <ProjectTasksSection projectId={project.id} projectKind="other" /> : null}
      </DetailColumns>

      <AnimatePresence>
        {isFormOpen ? <OtherProjectFormSheet project={project} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
      <DeleteProjectDialog
        project={project}
        deleteProject={deleteOtherProject}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => goBack(navigate, location, OTHER_PROJECTS_PATH)}
      />
    </PageContent>
  );
}
