import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { DevProjectFormSheet } from "@/components/projects/DevProjectFormSheet";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ProjectTasksHero } from "@/components/projects/ProjectTasksHero";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { DEVELOPMENT_PROJECTS_PATH } from "@/constants/routes/devProjectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";
import { deleteDevProject, fetchDevProject } from "@/services/projects/devProjectsService";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: DEVELOPMENT_PROJECTS_PATH, label: "Back to development projects" };

// One development project: when it is due and how its tasks go, the tasks, and its details
export function DevProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermission();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Fetch the project and the tasks, then the people on its team
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.DEV_PROJECT(projectId),
    queryFn: () => fetchDevProject(projectId),
  });
  const tasks = useAllTasks();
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
        <ErrorBanner message={error ?? "Project not found."} onRetry={reload} />
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      <ProjectTasksHero
        project={project}
        projectKind="dev"
        tasks={tasks.data}
        back={back}
        onEdit={() => setIsFormOpen(true)}
        onDelete={() => setIsDeleteOpen(true)}
      />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      <RecordColumns side={<ProjectDetailsCard project={project} teamMembers={team.data} />}>
        {can("tasks.read") ? <ProjectTasksSection projectId={project.id} projectKind="dev" /> : null}
      </RecordColumns>

      <AnimatePresence>
        {isFormOpen ? <DevProjectFormSheet project={project} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
      <DeleteProjectDialog
        project={project}
        deleteProject={deleteDevProject}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => goBack(navigate, location, DEVELOPMENT_PROJECTS_PATH)}
      />
    </PageContent>
  );
}
