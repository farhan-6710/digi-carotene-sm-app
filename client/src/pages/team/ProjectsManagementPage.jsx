import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { ProjectDirectoryPage } from "@/components/projects/ProjectDirectoryPage";
import { ProjectsTable } from "@/components/projects/ProjectsTable";
import { useProjectDialog } from "@/hooks/projects/useProjectDialog";
import { useProjectDirectory } from "@/hooks/projects/useProjectDirectory";
import { useProjectsQuery } from "@/hooks/projects/useProjectsQuery";
import { deleteProjectsByIds } from "@/services/projects/projectDeleteService";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { usePermissions } from "@/hooks/shared/usePermissions";

export function ProjectsManagementPage() {
  const { projects, isLoading, error, setError, reload } = useProjectsQuery();
  const { openAddDialog, openEditDialog, dialog } = useProjectDialog({ reload, setError });
  const directory = useProjectDirectory({
    projects,
    reload,
    filterByStatus: filterByActiveStatus,
    initialFilter: "active",
    deleteByIds: deleteProjectsByIds,
    deletedMessage: "Selected projects deleted.",
  });

  const { can } = usePermissions();

  return (
    <ProjectDirectoryPage
      heading="Social Media Projects"
      description="Manage client SM projects, social profile URLs, and team assignments. Posts are scheduled per project."
      error={error}
      onAdd={openAddDialog}
      dialog={<ProjectDialog {...dialog} />}
    >
      {error && projects.length === 0 ? null : (
        <ProjectsTable
          {...directory}
          isLoading={isLoading}
          onEditProject={openEditDialog}
          emptyAction={can("projects.create") ? { label: "Add project", onClick: openAddDialog } : undefined}
        />
      )}
    </ProjectDirectoryPage>
  );
}
