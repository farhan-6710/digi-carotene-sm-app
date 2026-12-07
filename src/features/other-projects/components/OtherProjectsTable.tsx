import { OtherProjectsTableRow } from "@/features/other-projects/components/OtherProjectsTableRow";
import {
  OTHER_PROJECTS_DIRECTORY_BULK_GRID_CLASS,
  otherProjectsDirectoryColumns,
  otherProjectsDirectoryConfig,
} from "@/features/other-projects/constants/otherProjectsDirectory";
import type { OtherProjectsTableProps } from "@/features/other-projects/types/components";
import { ProjectDirectoryTable } from "@/features/sm-projects/components/ProjectDirectoryTable";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/shared/constants/activeStatusFilter";

export function OtherProjectsTable({
  canEdit,
  canDelete = false,
  onToggleSelect,
  onEditProject,
  ...tableProps
}: OtherProjectsTableProps) {
  return (
    <ProjectDirectoryTable
      {...tableProps}
      canDelete={canDelete}
      statusOptions={PROJECT_STATUS_FILTER_OPTIONS}
      config={otherProjectsDirectoryConfig}
      columns={otherProjectsDirectoryColumns}
      bulkGridClass={OTHER_PROJECTS_DIRECTORY_BULK_GRID_CLASS}
      selectAllLabel="Select all other projects"
      renderRow={(project, selected) => (
        <OtherProjectsTableRow
          key={project.id}
          project={project}
          canEdit={canEdit}
          canDelete={canDelete}
          selected={selected}
          onToggleSelect={onToggleSelect}
          onEditProject={onEditProject}
        />
      )}
    />
  );
}
