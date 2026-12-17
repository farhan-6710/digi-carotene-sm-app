import { useMemo } from "react";

import type { ProjectDirectoryTableProps } from "@/features/sm-projects/types/projectDirectory";
import { ActiveStatusFilter } from "@/shared/components/ActiveStatusFilter";
import { DirectoryBulkDeleteBar } from "@/shared/components/DirectoryBulkDeleteBar";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

export function ProjectDirectoryTable<TProject extends { id: string }, TFilter extends string>({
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
}: ProjectDirectoryTableProps<TProject, TFilter>) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const columns = useBulkSelectColumns(baseColumns, {
    enabled: canDelete,
    allVisibleSelected,
    onToggleAllVisible,
    ariaLabel: selectAllLabel,
    disabled: isLoading || projects.length === 0,
  });

  return (
    <DirectoryTable
      title={config.title}
      description={config.description}
      gridClass={canDelete ? bulkGridClass : config.gridClass}
      columns={columns}
      emptyMessage={searchQuery.trim() ? "No projects match that search." : config.emptyMessage}
      isLoading={isLoading}
      emptyAction={searchQuery.trim() ? undefined : emptyAction}
      isEmpty={projects.length === 0}
      headerAside={
        <ListingFiltersChrome
          title="Project filters"
          activeCount={statusFilter !== "active" ? 1 : 0}
          leading={
            canDelete && onClearSelection && onBulkDelete ? (
              <DirectoryBulkDeleteBar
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
            <ListingSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search projects"
              disabled={isLoading}
            />
          }
        >
          <ActiveStatusFilter
            value={statusFilter}
            onChange={(value) => onStatusFilterChange(value as TFilter)}
            options={statusOptions}
            disabled={isLoading}
            placeholder="Filter projects"
          />
        </ListingFiltersChrome>
      }
    >
      {projects.map((project) => renderRow(project, selectedSet.has(project.id)))}
    </DirectoryTable>
  );
}
