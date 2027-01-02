import { useQuery } from "@tanstack/react-query";

import { DeleteProjectsBar } from "@/components/projects/DeleteProjectsBar";
import { ProjectsTableRow } from "@/components/projects/ProjectsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// Columns and their widths (without and with the check box) of the lists of projects
const PROJECTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(12rem,1.2fr)]",
  bulkGridClass:
    "grid-cols-[2.5rem_minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(12rem,1.2fr)]",
  columns: [
    { label: "Project" },
    { label: "Status" },
    { label: "Due date" },
    { label: "Manager" },
    { label: "Team" },
    { label: "Links" },
  ],
};

// Other projects have no links
const OTHER_PROJECTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]",
  bulkGridClass: "grid-cols-[2.5rem_minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]",
  columns: PROJECTS_TABLE.columns.slice(0, 5),
};

// The projects of one kind. A row opens the project. deleteByIds: the service function of this kind, only for those who
// may delete. A project that this person may not delete can't be ticked. buildPath: gives the address of a project
export function ProjectsTable({
  title,
  projects,
  isLoading,
  hasLinks,
  buildPath,
  deleteByIds,
  filters,
  emptyPicture,
  emptyMessage,
  emptyAction,
}) {
  const { can } = usePermission();
  const table = hasLinks ? PROJECTS_TABLE : OTHER_PROJECTS_TABLE;
  const gridClass = deleteByIds ? table.bulkGridClass : table.gridClass;

  // Only for the names of the team. Without them a row shows how many people there are
  const members = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });

  const canDelete = (project) => can("projects.delete", project);
  const deletableIds = projects.filter(canDelete).map((project) => project.id);
  const selection = useBulkSelection(deletableIds);
  const columns = useBulkSelectColumns(table.columns, {
    enabled: Boolean(deleteByIds),
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all projects",
    disabled: isLoading || deletableIds.length === 0,
  });

  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : projects.length}
      gridClass={gridClass}
      columns={columns}
      isLoading={isLoading}
      isEmpty={projects.length === 0}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      emptyAction={emptyAction}
      toolbar={
        <>
          {filters}
          {deleteByIds ? (
            <DeleteProjectsBar selectedIds={selection.selectedIds} onClear={selection.clear} deleteByIds={deleteByIds} />
          ) : null}
        </>
      }
    >
      {projects.map((project) => (
        <ProjectsTableRow
          key={project.id}
          project={project}
          to={buildPath(project.id)}
          gridClass={gridClass}
          members={members.data}
          hasLinks={hasLinks}
          isSelected={selection.isSelected(project.id)}
          canSelect={canDelete(project)}
          onToggleSelect={deleteByIds ? selection.toggle : undefined}
        />
      ))}
    </DataTable>
  );
}
