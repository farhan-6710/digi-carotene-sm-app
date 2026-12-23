import { useMemo } from "react";

import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { RescheduleDialog } from "@/components/tasks/RescheduleDialog";
import { TaskBulkBar } from "@/components/tasks/TaskBulkBar";
import { TasksTable } from "@/components/tasks/TasksTable";
import { TASK_STATUS_FILTER_LABELS } from "@/constants/tasks/taskStatusFilter";
import { useAuth } from "@/hooks/auth/useAuth";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { useListDrop } from "@/hooks/tasks/useListDrop";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";

// The tasks as a grouped table. Select rows to change many at once, or drag a row to another group
export function TasksListView({ tasks, isLoading, statusFilter, layout, hasFilters, onAddTask, onEditTask }) {
  const { teamMemberId, teamRole } = useAuth();
  const ids = useMemo(() => tasks.map((task) => task.id), [tasks]);
  const selection = useBulkSelection(ids);
  const selectedTasks = tasks.filter((task) => selection.isSelected(task.id));
  const { drop, status, rescheduleDialog } = useListDrop({ tasks, groupBy: layout.groupBy });

  return (
    <>
      <TasksTable
        title={`${TASK_STATUS_FILTER_LABELS[statusFilter]} tasks`}
        tasks={tasks}
        isLoading={isLoading}
        hasFilters={hasFilters}
        emptyAction={onAddTask ? { label: "Add task", onClick: onAddTask } : undefined}
        columnIds={layout.columnIds}
        groupBy={layout.groupBy}
        canEditTask={(task) => canEditTaskAccess({ task, teamRole, teamMemberId })}
        onEditTask={onEditTask}
        selectedIds={selection.selectedIds}
        allVisibleSelected={selection.allVisibleSelected}
        onToggleSelect={selection.toggle}
        onToggleAllVisible={selection.toggleAllVisible}
        drop={drop}
        bulkBar={selectedTasks.length > 0 ? <TaskBulkBar tasks={selectedTasks} onClear={selection.clear} /> : null}
      />
      <ChangeTaskStatusDialogs status={status} />
      {rescheduleDialog.task ? <RescheduleDialog {...rescheduleDialog} /> : null}
    </>
  );
}
