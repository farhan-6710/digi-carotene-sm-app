import { OtherProjectDialog } from "@/features/other-projects/components/OtherProjectDialog";
import { OtherProjectsTable } from "@/features/other-projects/components/OtherProjectsTable";
import { useOtherProjectDialog } from "@/features/other-projects/hooks/useOtherProjectDialog";
import { useOtherProjectsQuery } from "@/features/other-projects/hooks/useOtherProjectsQuery";
import { ProjectDirectoryPage } from "@/features/sm-projects/components/ProjectDirectoryPage";
import { useProjectDirectory } from "@/features/sm-projects/hooks/useProjectDirectory";
import { deleteOtherProjectsByIds } from "@/services/projects/projectDeleteService";
import { filterByActiveStatus } from "@/shared/utils/activeStatusFilterUtils";
import { usePermissions } from "@/shared/hooks/usePermissions";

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
