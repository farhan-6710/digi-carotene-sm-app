import { DeleteProjectsBar } from "@/components/projects/DeleteProjectsBar";
import { ActiveStatusFilter } from "@/components/shared/ActiveStatusFilter";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of social media, development or other projects, with its filters and a checkbox per row for those who may delete.
// table: texts and columns, such as PROJECTS_TABLE. Row: the component for one project. deleteByIds: the service function
export function ProjectsTable({
  table,
  Row,
  projects,
  isLoading,
  canEdit,
  canDelete,
  onEditProject,
  deleteByIds,
  deletedMessage,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  emptyAction,
}) {
  const selection = useBulkSelection(projects.map((project) => project.id));
  const columns = useBulkSelectColumns(table.columns, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: table.selectAllLabel,
    disabled: isLoading || projects.length === 0,
  });
  const isSearching = searchQuery.trim() !== "";

  return (
    <DataTable
      title={table.title}
      description={table.description}
      gridClass={canDelete ? table.bulkGridClass : table.gridClass}
      columns={columns}
      emptyMessage={isSearching ? "No projects match that search." : table.emptyMessage}
      isLoading={isLoading}
      emptyAction={isSearching ? undefined : emptyAction}
      isEmpty={projects.length === 0}
      headerAside={
        <TableFilters
          title="Project filters"
          activeCount={statusFilter !== "active" ? 1 : 0}
          leading={
            canDelete ? (
              <DeleteProjectsBar
                selectedIds={selection.selectedIds}
                onClear={selection.clear}
                deleteByIds={deleteByIds}
                deletedMessage={deletedMessage}
              />
            ) : null
          }
          search={
            <TableSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search projects"
              disabled={isLoading}
            />
          }
        >
          <ActiveStatusFilter
            value={statusFilter}
            onChange={onStatusFilterChange}
            options={table.statusOptions}
            disabled={isLoading}
            placeholder="Filter projects"
          />
        </TableFilters>
      }
    >
      {projects.map((project) => (
        <Row
          key={project.id}
          project={project}
          canEdit={canEdit}
          canDelete={canDelete}
          selected={selection.isSelected(project.id)}
          onToggleSelect={selection.toggle}
          onEditProject={onEditProject}
        />
      ))}
    </DataTable>
  );
}
