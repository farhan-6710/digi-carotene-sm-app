import { useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useListDrop } from "@/features/tasks-management/hooks/useListDrop";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { useTaskListLayout } from "@/features/tasks-management/hooks/useTaskListLayout";
import { useTaskSavedViews } from "@/features/tasks-management/hooks/useTaskSavedViews";
import { useTasksManagementList } from "@/features/tasks-management/hooks/useTasksManagementList";
import type { TasksSource } from "@/features/tasks-management/types/taskList";
import type { Task } from "@/features/tasks-management/types/types";
import { canEditTaskAccess } from "@/features/tasks-management/utils/taskAccessUtils";
import { countTaskFilters } from "@/features/tasks-management/utils/taskFilterCounts";
import { filterTasksByPeriod } from "@/features/tasks-management/utils/taskFilters";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Everything the All tasks and My Tasks pages share: filters, view, layout, dialogs and drag and drop. */
export function useTasksWorkspace(source: TasksSource) {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const { resolvedRange, dateFilterProps } = useDateFiltersTwo();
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
    canEditTask: (task: Task) => canEditTaskAccess({ task, teamRole, teamMemberId }),
  };
}
