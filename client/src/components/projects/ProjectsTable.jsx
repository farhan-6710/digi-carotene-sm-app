import { ProjectsTableRow } from "@/components/projects/ProjectsTableRow";
import {
  PROJECTS_DIRECTORY_BULK_GRID_CLASS,
  projectsDirectoryColumns,
  projectsDirectoryConfig,
} from "@/constants/projects/projectsDirectory";
import { ProjectDirectoryTable } from "@/components/projects/ProjectDirectoryTable";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

export function ProjectsTable({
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
