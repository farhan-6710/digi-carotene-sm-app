import { useMemo, useState } from "react";

import type { SearchableProject, UseProjectDirectoryOptions } from "@/features/sm-projects/types/projectDirectory";
import { useDirectoryBulkDelete } from "@/shared/hooks/useDirectoryBulkDelete";
import { useDirectoryBulkSelection } from "@/shared/hooks/useDirectoryBulkSelection";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { matchesListingSearch } from "@/shared/utils/listingSearch";

/** Status filter, search, bulk select and bulk delete for an SM, dev or other project list. */
export function useProjectDirectory<TProject extends SearchableProject, TFilter extends string>({
  projects,
  reload,
  filterByStatus,
  initialFilter,
  deleteByIds,
  deletedMessage,
}: UseProjectDirectoryOptions<TProject, TFilter>) {
  const { can } = usePermissions();
  const [statusFilter, setStatusFilter] = useState<TFilter>(initialFilter);
  const [searchQuery, setSearchQuery] = useState("");

  const visibleProjects = useMemo(
    () =>
      filterByStatus(projects, statusFilter).filter((project) =>
        matchesListingSearch(searchQuery, [
          project.project_name,
          project.clients?.client_name,
          project.team_members?.member_name,
          project.description,
        ]),
      ),
    [filterByStatus, projects, searchQuery, statusFilter],
  );
  const visibleIds = useMemo(() => visibleProjects.map((project) => project.id), [visibleProjects]);

  const bulk = useDirectoryBulkSelection(visibleIds);
  const { isDeleting, runBulkDelete } = useDirectoryBulkDelete({
    deleteByIds,
    reload,
    clearSelection: bulk.clear,
    successMessage: deletedMessage,
  });

  return {
    projects: visibleProjects,
    canEdit: can("projects.update"),
    canDelete: can("projects.delete"),
    selectedIds: bulk.selectedIds,
    allVisibleSelected: bulk.allVisibleSelected,
    isDeleting,
    onToggleSelect: bulk.toggle,
    onToggleAllVisible: bulk.toggleAllVisible,
    onClearSelection: bulk.clear,
    onBulkDelete: () => runBulkDelete(bulk.selectedIds),
    statusFilter,
    onStatusFilterChange: setStatusFilter,
    searchQuery,
    onSearchQueryChange: setSearchQuery,
  };
}
