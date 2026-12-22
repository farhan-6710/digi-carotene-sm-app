import { DevProjectsTableRow } from "@/components/projects/DevProjectsTableRow";
import {
  DEV_PROJECTS_DIRECTORY_BULK_GRID_CLASS,
  devProjectsDirectoryColumns,
  devProjectsDirectoryConfig,
} from "@/constants/projects/devProjectsDirectory";
import { ProjectDirectoryTable } from "@/components/projects/ProjectDirectoryTable";
import { DEV_PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/projects/devProjectStatus";

export function DevProjectsTable({
  canEdit,
  canDelete = false,
  onToggleSelect,
  onEditProject,
  ...tableProps
}) {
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
