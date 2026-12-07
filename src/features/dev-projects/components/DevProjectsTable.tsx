import { DevProjectsTableRow } from "@/features/dev-projects/components/DevProjectsTableRow";
import {
  DEV_PROJECTS_DIRECTORY_BULK_GRID_CLASS,
  devProjectsDirectoryColumns,
  devProjectsDirectoryConfig,
} from "@/features/dev-projects/constants/devProjectsDirectory";
import type { DevProjectsTableProps } from "@/features/dev-projects/types/components";
import { ProjectDirectoryTable } from "@/features/sm-projects/components/ProjectDirectoryTable";
import { DEV_PROJECT_STATUS_FILTER_OPTIONS } from "@/features/dev-projects/constants/devProjectStatus";

export function DevProjectsTable({
  canEdit,
  canDelete = false,
  onToggleSelect,
  onEditProject,
  ...tableProps
}: DevProjectsTableProps) {
  return (
    <ProjectDirectoryTable
      {...tableProps}
      canDelete={canDelete}
      statusOptions={DEV_PROJECT_STATUS_FILTER_OPTIONS}
      config={devProjectsDirectoryConfig}
      columns={devProjectsDirectoryColumns}
      bulkGridClass={DEV_PROJECTS_DIRECTORY_BULK_GRID_CLASS}
      selectAllLabel="Select all development projects"
      renderRow={(project, selected) => (
        <DevProjectsTableRow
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
