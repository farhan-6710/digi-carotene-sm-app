import { OtherProjectDialog } from "@/components/projects/OtherProjectDialog";
import { OtherProjectsTable } from "@/components/projects/OtherProjectsTable";
import { useOtherProjectDialog } from "@/hooks/projects/useOtherProjectDialog";
import { useOtherProjectsQuery } from "@/hooks/projects/useOtherProjectsQuery";
import { ProjectDirectoryPage } from "@/components/projects/ProjectDirectoryPage";
import { useProjectDirectory } from "@/hooks/projects/useProjectDirectory";
import { deleteOtherProjectsByIds } from "@/services/projects/projectDeleteService";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { usePermissions } from "@/hooks/shared/usePermissions";

export function OtherProjectsManagementPage() {
  const { projects, isLoading, error, setError, reload } = useOtherProjectsQuery();
  const { openAddDialog, openEditDialog, dialog } = useOtherProjectDialog({ reload, setError });
  const directory = useProjectDirectory({
    projects,
    reload,
    filterByStatus: filterByActiveStatus,
    initialFilter: "active",
    deleteByIds: deleteOtherProjectsByIds,
    deletedMessage: "Selected other projects deleted.",
  });

  const { can } = usePermissions();

  return (
    <ProjectDirectoryPage
      heading="Other Projects"
      description="Manage projects that are not social media or development work."
      error={error}
      onAdd={openAddDialog}
      dialog={<OtherProjectDialog {...dialog} />}
    >
      {error && projects.length === 0 ? null : (
        <OtherProjectsTable
          {...directory}
          isLoading={isLoading}
          onEditProject={openEditDialog}
          emptyAction={can("projects.create") ? { label: "Add project", onClick: openAddDialog } : undefined}
        />
      )}
    </ProjectDirectoryPage>
  );
}
