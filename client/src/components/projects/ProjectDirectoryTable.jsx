import { useMemo } from "react";

import { ActiveStatusFilter } from "@/components/shared/ActiveStatusFilter";
import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";

export function ProjectDirectoryTable({
  projects,
  isLoading,
  canDelete = false,
  selectedIds = [],
  allVisibleSelected = false,
  isDeleting = false,
  onToggleAllVisible,
  onClearSelection,
  onBulkDelete,
  statusFilter,
  onStatusFilterChange,
  statusOptions,
  searchQuery,
  onSearchQueryChange,
  config,
  columns: baseColumns,
  bulkGridClass,
  selectAllLabel,
  renderRow,
  emptyAction,
}) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const columns = useBulkSelectColumns(baseColumns, {
    enabled: canDelete,
    allVisibleSelected,
    onToggleAllVisible,
    ariaLabel: selectAllLabel,
    disabled: isLoading || projects.length === 0,
  });

  return (
    <DataTable
      title={config.title}
      description={config.description}
      gridClass={canDelete ? bulkGridClass : config.gridClass}
      columns={columns}
      emptyMessage={searchQuery.trim() ? "No projects match that search." : config.emptyMessage}
      isLoading={isLoading}
      emptyAction={searchQuery.trim() ? undefined : emptyAction}
      isEmpty={projects.length === 0}
      headerAside={
        <TableFilters
          title="Project filters"
          activeCount={statusFilter !== "active" ? 1 : 0}
          leading={
            canDelete && onClearSelection && onBulkDelete ? (
              <BulkDeleteBar
                selectedCount={selectedIds.length}
                singularLabel="project"
                pluralLabel="projects"
                isDeleting={isDeleting}
                onClear={onClearSelection}
                onConfirmDelete={onBulkDelete}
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
            onChange={(value) => onStatusFilterChange(value)}
            options={statusOptions}
            disabled={isLoading}
            placeholder="Filter projects"
          />
        </TableFilters>
      }
    >
      {projects.map((project) => renderRow(project, selectedSet.has(project.id)))}
    </DataTable>
  );
}
