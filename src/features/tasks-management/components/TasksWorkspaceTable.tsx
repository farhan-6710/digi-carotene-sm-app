import { TaskBulkBar } from "@/features/tasks-management/components/TaskBulkBar";
import { TasksTable } from "@/features/tasks-management/components/TasksTable";
import { TASK_STATUS_FILTER_LABELS } from "@/features/tasks-management/constants/taskStatusFilter";
import type { TasksWorkspaceTableProps } from "@/features/tasks-management/types/taskList";

/** The List view: grouped table, bulk bar, and drag between groups. */
export function TasksWorkspaceTable({ workspace }: TasksWorkspaceTableProps) {
  const { list, layout } = workspace;

  return (
    <TasksTable
      emptyAction={workspace.canCreate ? { label: "Add task", onClick: () => workspace.openAddDialog() } : undefined}
      title={`${TASK_STATUS_FILTER_LABELS[list.statusFilter]} tasks`}
      tasks={list.filteredTasks}
      isLoading={list.isLoading}
      hasFilters={workspace.hasFilters}
      columnIds={layout.columnIds}
      groupBy={layout.groupBy}
      canEditTask={workspace.canEditTask}
      selectedIds={list.bulk.selectedIds}
      allVisibleSelected={list.bulk.allVisibleSelected}
      onToggleSelect={list.bulk.toggle}
      onToggleAllVisible={list.bulk.toggleAllVisible}
      onEditTask={workspace.openEditDialog}
      drop={workspace.listDrop.drop}
      bulkBar={
        <TaskBulkBar
          tasks={list.filteredTasks.filter((task) => list.bulk.isSelected(task.id))}
          reload={list.reload}
          onClear={list.bulk.clear}
          canDelete={workspace.canDelete}
          isDeleting={list.isDeleting}
          onDelete={() => list.runBulkDelete(list.bulk.selectedIds)}
        />
      }
    />
  );
}
