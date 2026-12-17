import { Plus } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TaskBulkBar } from "@/features/tasks-management/components/TaskBulkBar";
import { TaskDrawer } from "@/features/tasks-management/components/TaskDrawer";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TasksBoardView } from "@/features/tasks-management/components/TasksBoardView";
import { TasksFilterBar } from "@/features/tasks-management/components/TasksFilterBar";
import { TasksTable } from "@/features/tasks-management/components/TasksTable";
import { TasksTabs } from "@/features/tasks-management/components/TasksTabs";
import { TasksQuickAddBar } from "@/features/tasks-management/components/TasksQuickAddBar";
import { TasksViewBar } from "@/features/tasks-management/components/TasksViewBar";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { TASK_STATUS_FILTER_LABELS } from "@/features/tasks-management/constants/taskStatusFilter";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { useTaskSavedViews } from "@/features/tasks-management/hooks/useTaskSavedViews";
import { useTaskListLayout } from "@/features/tasks-management/hooks/useTaskListLayout";
import { useTasksManagementList } from "@/features/tasks-management/hooks/useTasksManagementList";
import { canEditTaskAccess } from "@/features/tasks-management/utils/taskAccessUtils";
import { countTaskFilters } from "@/features/tasks-management/utils/taskFilterCounts";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

export function TasksManagementPage() {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const list = useTasksManagementList();
  const { openAddDialog, openEditDialog, dialog } = useTaskDialog({ reload: list.reload, setError: list.setError });
  const layout = useTaskListLayout();
  const savedViews = useTaskSavedViews();
  const canCreate = can("tasks.create");
  const filterProps = {
    isLoading: list.isLoading,
    searchQuery: list.searchQuery,
    onSearchQueryChange: list.setSearchQuery,
    statusFilter: list.statusFilter,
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
  const hasFilters = countTaskFilters(filterProps).total > 0;

  return (
    <PageShell
      heading="Tasks"
      description="Every task you can see, across projects."
      error={list.error}
      onRetry={() => void list.reload()}
      actions={
        canCreate ? (
          <>
            <TasksQuickAddBar projectKey={list.projectFilter === TASKS_ALL_PROJECTS ? "" : list.projectFilter} />
            <Button onClick={() => openAddDialog()}>
              <Plus aria-hidden="true" />
              Add task
            </Button>
          </>
        ) : null
      }
      dialog={
        <>
          {canCreate || can("tasks.update") ? <TaskDialog {...dialog} /> : null}
          <TaskDrawer keys={list.filteredTasks.map((task) => task.key)} onChanged={list.reload} />
        </>
      }
    >
      <TasksTabs activeId="all" />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <TasksFilterBar {...filterProps} />
        <TasksViewBar view={list.view} onViewChange={list.setView} sort={list.sort} onSortChange={list.setSort} savedViews={savedViews} layout={layout} />
      </div>
      {list.error && list.filteredTasks.length === 0 ? null : list.view === "board" ? (
        <TasksBoardView tasks={list.filteredTasks} isLoading={list.isLoading} hasFilters={hasFilters} reload={list.reload} />
      ) : (
        <TasksTable
          emptyAction={canCreate ? { label: "Add task", onClick: () => openAddDialog() } : undefined}
          title={`${TASK_STATUS_FILTER_LABELS[list.statusFilter]} tasks`}
          tasks={list.filteredTasks}
          isLoading={list.isLoading}
          hasFilters={hasFilters}
          columnIds={layout.columnIds}
          groupBy={layout.groupBy}
          canEditTask={(task) => canEditTaskAccess({ task, teamRole, teamMemberId })}
          selectedIds={list.bulk.selectedIds}
          allVisibleSelected={list.bulk.allVisibleSelected}
          onToggleSelect={list.bulk.toggle}
          onToggleAllVisible={list.bulk.toggleAllVisible}
          onEditTask={openEditDialog}
          bulkBar={
            <TaskBulkBar
              tasks={list.filteredTasks.filter((task) => list.bulk.isSelected(task.id))}
              reload={list.reload}
              onClear={list.bulk.clear}
              canDelete={can("tasks.delete")}
              isDeleting={list.isDeleting}
              onDelete={() => list.runBulkDelete(list.bulk.selectedIds)}
            />
          }
        />
      )}
    </PageShell>
  );
}
