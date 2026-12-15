import { Plus } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TaskBulkBar } from "@/features/tasks-management/components/TaskBulkBar";
import { TaskDrawer } from "@/features/tasks-management/components/TaskDrawer";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TasksBoardView } from "@/features/tasks-management/components/TasksBoardView";
import { TasksTable } from "@/features/tasks-management/components/TasksTable";
import { TasksTabs } from "@/features/tasks-management/components/TasksTabs";
import { TasksQuickAddBar } from "@/features/tasks-management/components/TasksQuickAddBar";
import { TasksViewBar } from "@/features/tasks-management/components/TasksViewBar";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { useTaskSavedViews } from "@/features/tasks-management/hooks/useTaskSavedViews";
import { useTaskListLayout } from "@/features/tasks-management/hooks/useTaskListLayout";
import { useTasksManagementList } from "@/features/tasks-management/hooks/useTasksManagementList";
import { canEditTaskAccess } from "@/features/tasks-management/utils/taskAccessUtils";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

export function TasksManagementPage() {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const list = useTasksManagementList();
  const { openAddDialog, openEditDialog, dialog } = useTaskDialog({
    reload: list.reload,
    setError: list.setError,
  });
  const canDelete = can("tasks.delete");
  const layout = useTaskListLayout();
  const savedViews = useTaskSavedViews();
  const filterProps = {
    isLoading: list.isLoading,
    searchQuery: list.searchQuery,
    onSearchQueryChange: list.setSearchQuery,
    sort: list.sort,
    onSortChange: list.setSort,
    statusFilter: list.statusFilter,
    onStatusFilterChange: list.setStatusFilter,
    clientFilter: list.clientFilter,
    onClientFilterChange: list.setClientFilter,
    clientOptions: list.clientOptions,
    projectFilter: list.projectFilter,
    onProjectFilterChange: list.setProjectFilter,
    projectOptions: list.projectOptions,
    advancedFilters: list.advancedFilters,
    onAdvancedFiltersChange: list.setAdvancedFilters,
  };

  return (
    <PageShell
      heading="Tasks"
      description="Create and assign project tasks."
      error={list.error}
      actions={
        can("tasks.create") ? (
          <Button
            onClick={() => openAddDialog()}
          >
            <Plus className="mr-2 size-4" />
            Add Task
          </Button>
        ) : null
      }
      dialog={
        <>
          {can("tasks.create") || can("tasks.update") ? <TaskDialog {...dialog} /> : null}
          <TaskDrawer keys={list.filteredTasks.map((task) => task.key)} onChanged={list.reload} />
        </>
      }
    >
      <TasksTabs activeId="all" />
      {can("tasks.create") ? <TasksQuickAddBar projectKey={list.projectFilter === TASKS_ALL_PROJECTS ? "" : list.projectFilter} /> : null}
      <TasksViewBar view={list.view} onViewChange={list.setView} savedViews={savedViews} layout={layout} />
      {list.view === "list" ? (
        <TaskBulkBar tasks={list.filteredTasks.filter((task) => list.bulk.isSelected(task.id))} reload={list.reload} onClear={list.bulk.clear} />
      ) : null}
      {list.view === "board" ? (
        <TasksBoardView
          filterProps={filterProps}
          tasks={list.filteredTasks}
          tab={list.tab}
          onTabChange={list.setTab}
          reload={list.reload}
        />
      ) : (
        <TasksTable
          {...filterProps}
          columnIds={layout.columnIds}
          groupBy={layout.groupBy}
          tasks={list.filteredTasks}
          canEditTask={(task) => canEditTaskAccess({ task, teamRole, teamMemberId })}
          canDelete={canDelete}
          selectedIds={list.bulk.selectedIds}
          allVisibleSelected={list.bulk.allVisibleSelected}
          isDeleting={list.isDeleting}
          onToggleSelect={list.bulk.toggle}
          onToggleAllVisible={list.bulk.toggleAllVisible}
          onClearSelection={list.bulk.clear}
          onBulkDelete={() => list.runBulkDelete(list.bulk.selectedIds)}
          onEditTask={openEditDialog}
          tab={list.tab}
          onTabChange={list.setTab}
        />
      )}
    </PageShell>
  );
}
