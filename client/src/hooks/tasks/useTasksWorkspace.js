import { useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useListDrop } from "@/hooks/tasks/useListDrop";
import { useTaskDialog } from "@/hooks/tasks/useTaskDialog";
import { useTaskListLayout } from "@/hooks/tasks/useTaskListLayout";
import { useTaskSavedViews } from "@/hooks/tasks/useTaskSavedViews";
import { useTasksManagementList } from "@/hooks/tasks/useTasksManagementList";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";
import { countTaskFilters } from "@/utils/tasks/taskFilterCounts";
import { filterTasksByPeriod } from "@/utils/tasks/taskFilters";
import { useDateFilters } from "@/hooks/shared/useDateFilters";
import { usePermissions } from "@/hooks/shared/usePermissions";

/** Everything the All tasks and My Tasks pages share: filters, view, layout, dialogs and drag and drop. */
export function useTasksWorkspace(source) {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const { resolvedRange, dateFilterProps } = useDateFilters();
  const tasksInPeriod = useMemo(() => filterTasksByPeriod(source.tasks, resolvedRange), [source.tasks, resolvedRange]);
  const list = useTasksManagementList({ ...source, tasks: tasksInPeriod });
  const { openAddDialog, openEditDialog, dialog } = useTaskDialog({ reload: list.reload, setError: list.setError });
  const layout = useTaskListLayout();
  const savedViews = useTaskSavedViews();
  const listDrop = useListDrop({ tasks: list.filteredTasks, groupBy: layout.groupBy, reload: list.reload });

  const filterProps = {
    isLoading: list.isLoading,
    searchQuery: list.searchQuery,
    onSearchQueryChange: list.setSearchQuery,
    statusFilter: list.statusFilter,
    hideStatusFilter: list.view === "board",
    onStatusFilterChange: list.setStatusFilter,
    clientFilter: list.clientFilter,
    onClientFilterChange: list.setClientFilter,
    clientOptions: list.clientOptions,
    projectFilter: list.projectFilter,
    onProjectFilterChange: list.setProjectFilter,
    projectOptions: list.projectOptions,
    tab: list.tab,
    onTabChange: list.setTab,
    advancedFilters: list.advancedFilters,
    onAdvancedFiltersChange: list.setAdvancedFilters,
    onClearAll: list.clearFilters,
  };

  return {
    list,
    layout,
    savedViews,
    listDrop,
    filterProps,
    dateFilterProps,
    hasFilters: countTaskFilters(filterProps).total > 0 || tasksInPeriod.length < source.tasks.length,
    dialog,
    openAddDialog,
    openEditDialog,
    canCreate: can("tasks.create"),
    canUpdate: can("tasks.update"),
    canDelete: can("tasks.delete"),
    canEditTask: (task) => canEditTaskAccess({ task, teamRole, teamMemberId }),
  };
}
