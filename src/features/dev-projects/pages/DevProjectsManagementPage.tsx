import { DevProjectDialog } from "@/features/dev-projects/components/DevProjectDialog";
import { DevProjectsTable } from "@/features/dev-projects/components/DevProjectsTable";
import type { DevProjectStatusFilterId } from "@/features/dev-projects/constants/devProjectStatus";
import { useDevProjectDialog } from "@/features/dev-projects/hooks/useDevProjectDialog";
import { useDevProjectsQuery } from "@/features/dev-projects/hooks/useDevProjectsQuery";
import type { DevProjectListItem } from "@/features/dev-projects/types/types";
import { filterByDevProjectStatus } from "@/features/dev-projects/utils/devProjectStatusFilterUtils";
import { ProjectDirectoryPage } from "@/features/sm-projects/components/ProjectDirectoryPage";
import { useProjectDirectory } from "@/features/sm-projects/hooks/useProjectDirectory";
import { deleteDevProjectsByIds } from "@/services/projects/projectDeleteService";
import { usePermissions } from "@/shared/hooks/usePermissions";

export function DevProjectsManagementPage() {
  const { projects, isLoading, error, setError, reload } = useDevProjectsQuery();
  const { openAddDialog, openEditDialog, dialog } = useDevProjectDialog({ reload, setError });
  const directory = useProjectDirectory<DevProjectListItem, DevProjectStatusFilterId>({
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
