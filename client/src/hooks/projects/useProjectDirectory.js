import { useMemo, useState } from "react";

import { useBulkDelete } from "@/hooks/shared/useBulkDelete";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

/** Status filter, search, bulk select and bulk delete for an SM, dev or other project list. */
export function useProjectDirectory({
  projects,
  reload,
  filterByStatus,
  initialFilter,
  deleteByIds,
  deletedMessage,
}) {
  const { can } = usePermissions();
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [searchQuery, setSearchQuery] = useState("");

  const visibleProjects = useMemo(
    () =>
      filterByStatus(projects, statusFilter).filter((project) =>
        matchesTableSearch(searchQuery, [
          project.project_name,
          project.clients?.client_name,
          project.team_members?.member_name,
          project.description,
        ]),
      ),
    [filterByStatus, projects, searchQuery, statusFilter],
  );
  const visibleIds = useMemo(() => visibleProjects.map((project) => project.id), [visibleProjects]);

  const bulk = useBulkSelection(visibleIds);
  const { isDeleting, runBulkDelete } = useBulkDelete({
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
