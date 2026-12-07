import { ProjectsTableRow } from "@/features/sm-projects/components/ProjectsTableRow";
import {
  PROJECTS_DIRECTORY_BULK_GRID_CLASS,
  projectsDirectoryColumns,
  projectsDirectoryConfig,
} from "@/features/sm-projects/constants/projectsDirectory";
import type { ProjectsTableProps } from "@/features/sm-projects/types/components";
import { ProjectDirectoryTable } from "@/features/sm-projects/components/ProjectDirectoryTable";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/shared/constants/activeStatusFilter";

export function ProjectsTable({
  canEdit,
  canDelete = false,
  onToggleSelect,
  onEditProject,
  ...tableProps
}: ProjectsTableProps) {
  return (
    <ProjectDirectoryTable
      {...tableProps}
      canDelete={canDelete}
      statusOptions={PROJECT_STATUS_FILTER_OPTIONS}
      config={projectsDirectoryConfig}
      columns={projectsDirectoryColumns}
      bulkGridClass={PROJECTS_DIRECTORY_BULK_GRID_CLASS}
      selectAllLabel="Select all projects"
      renderRow={(project, selected) => (
        <ProjectsTableRow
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
