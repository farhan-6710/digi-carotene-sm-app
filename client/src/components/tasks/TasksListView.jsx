import { useMemo } from "react";

import { TaskBulkBar } from "@/components/tasks/TaskBulkBar";
import { TasksTable } from "@/components/tasks/TasksTable";
import { TASK_STATUS_FILTER_LABELS } from "@/constants/tasks/taskStatusFilter";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { listDropTarget } from "@/utils/tasks/taskListDrop";

// The tasks as a list in groups. Tick rows to change many at once, or drag a row to another group
export function TasksListView({ tasks, statusFilter, layout, tools, changes, ...tableProps }) {
  const { groupBy, columnIds } = layout;
  const ids = useMemo(() => tasks.map((task) => task.id), [tasks]);
  const selection = useBulkSelection(ids);
  const selectedTasks = tasks.filter((task) => selection.isSelected(task.id));

  // The task gets the status, priority or day of the group it is dropped on
  function dropTask(taskId, groupId) {
    const task = tasks.find((item) => item.id === taskId);
    const target = listDropTarget(groupBy, groupId, new Date());
    if (!task || !target) return;

    if (target.kind === "status") changes.status.moveToStatus(task, target.status);
    if (target.kind === "priority") changes.setPriority(task, target.priority);
    if (target.kind === "due") changes.moveToDay(task, target.due);
  }

  return (
    <TasksTable
      {...tableProps}
      title={statusFilter === "all" ? "All tasks" : `${TASK_STATUS_FILTER_LABELS[statusFilter]} tasks`}
      tasks={tasks}
      columnIds={columnIds}
      groupBy={groupBy}
      selection={selection}
      onDropTask={dropTask}
      canDropOn={(groupId) => Boolean(listDropTarget(groupBy, groupId, new Date()))}
      changes={changes}
      tools={selectedTasks.length > 0 ? <TaskBulkBar tasks={selectedTasks} onClear={selection.clear} /> : tools}
    />
  );
}
