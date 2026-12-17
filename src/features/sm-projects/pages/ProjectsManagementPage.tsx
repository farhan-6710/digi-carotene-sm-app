import { ProjectDialog } from "@/features/sm-projects/components/ProjectDialog";
import { ProjectDirectoryPage } from "@/features/sm-projects/components/ProjectDirectoryPage";
import { ProjectsTable } from "@/features/sm-projects/components/ProjectsTable";
import { useProjectDialog } from "@/features/sm-projects/hooks/useProjectDialog";
import { useProjectDirectory } from "@/features/sm-projects/hooks/useProjectDirectory";
import { useProjectsQuery } from "@/features/sm-projects/hooks/useProjectsQuery";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import { deleteProjectsByIds } from "@/services/projects/projectDeleteService";
import type { ActiveStatusFilterId } from "@/shared/constants/activeStatusFilter";
import { filterByActiveStatus } from "@/shared/utils/activeStatusFilterUtils";
import { usePermissions } from "@/shared/hooks/usePermissions";

export function ProjectsManagementPage() {
  const { projects, isLoading, error, setError, reload } = useProjectsQuery();
  const { openAddDialog, openEditDialog, dialog } = useProjectDialog({ reload, setError });
  const directory = useProjectDirectory<ProjectListItem, ActiveStatusFilterId>({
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
