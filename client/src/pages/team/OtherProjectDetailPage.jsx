import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { OtherProjectFormSheet } from "@/components/projects/OtherProjectFormSheet";
import { ProjectActions } from "@/components/projects/ProjectActions";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ProjectTaskNumbers } from "@/components/projects/ProjectTaskNumbers";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { OTHER_PROJECTS_PATH } from "@/constants/routes/otherProjectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { deleteOtherProject, fetchOtherProject } from "@/services/projects/otherProjectsService";
import { fetchTeamMembersByIds } from "@/services/team/teamMembersService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: OTHER_PROJECTS_PATH, label: "Back to other projects" };

// One other project: its facts, numbers and tasks
export function OtherProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Fetch the project, then the people on its team
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.OTHER_PROJECT(projectId),
    queryFn: () => fetchOtherProject(projectId),
  });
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

  if (projectQuery.isPending) return <DetailPageSkeleton back={back} hasNumbers />;

  if (!project) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Project" back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        back={back}
        oneSmallAction
        actions={
          <ProjectActions
            onEdit={can("projects.update") ? () => setIsFormOpen(true) : undefined}
            onDelete={can("projects.delete") ? () => setIsDeleteOpen(true) : undefined}
          />
        }
      />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      <ProjectFacts project={project} teamMembers={team.data} isTeamView />
      <ProjectTaskNumbers projectId={project.id} projectKind="other" />
      <ProjectTasksSection projectId={project.id} projectKind="other" />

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
