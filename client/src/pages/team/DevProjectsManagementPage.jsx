import { DevProjectDialog } from "@/components/projects/DevProjectDialog";
import { DevProjectsTable } from "@/components/projects/DevProjectsTable";
import { useDevProjectDialog } from "@/hooks/projects/useDevProjectDialog";
import { useDevProjectsQuery } from "@/hooks/projects/useDevProjectsQuery";
import { filterByDevProjectStatus } from "@/utils/projects/devProjectStatusFilterUtils";
import { ProjectDirectoryPage } from "@/components/projects/ProjectDirectoryPage";
import { useProjectDirectory } from "@/hooks/projects/useProjectDirectory";
import { deleteDevProjectsByIds } from "@/services/projects/projectDeleteService";
import { usePermissions } from "@/hooks/shared/usePermissions";

export function DevProjectsManagementPage() {
  const { projects, isLoading, error, setError, reload } = useDevProjectsQuery();
  const { openAddDialog, openEditDialog, dialog } = useDevProjectDialog({ reload, setError });
  const directory = useProjectDirectory({
    projects,
    reload,
    filterByStatus: filterByDevProjectStatus,
    initialFilter: "active",
    deleteByIds: deleteDevProjectsByIds,
    deletedMessage: "Selected development projects deleted.",
  });

  const { can } = usePermissions();

  return (
    <ProjectDirectoryPage
      heading="Development Projects"
      description="Manage client development projects and environment links."
      error={error}
      onAdd={openAddDialog}
      dialog={<DevProjectDialog {...dialog} />}
    >
      {error && projects.length === 0 ? null : (
        <DevProjectsTable
          {...directory}
          isLoading={isLoading}
          onEditProject={openEditDialog}
          emptyAction={can("projects.create") ? { label: "Add project", onClick: openAddDialog } : undefined}
        />
      )}
    </ProjectDirectoryPage>
  );
}
