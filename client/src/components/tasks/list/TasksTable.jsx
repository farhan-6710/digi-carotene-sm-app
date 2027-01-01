import { useMemo } from "react";

import { DataTable } from "@/components/shared/DataTable";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { TaskGroup } from "@/components/tasks/list/TaskGroup";
import { TaskRow } from "@/components/tasks/list/TaskRow";
import { TASK_COLUMN_MIN_PX } from "@/constants/tasks/taskColumns";
import { groupTasks } from "@/utils/tasks/taskGrouping";
import { taskColumnHeaders, taskGridStyle } from "@/utils/tasks/taskColumns";

const MENU_COLUMN = { id: "actions", label: "Actions", header: <span className="sr-only">Actions</span> };

// A list of tasks in pages, with or without groups. filterKey: see TaskGroup. selection: what useBulkSelection returns, when rows can be ticked.
// onDropTask(taskId, groupId) with canDropOn(groupId): when rows can be dragged to another group
export function TasksTable({
  title, tasks, isLoading, emptyPicture, emptyMessage, tools, columnIds, groupBy = "none", showProject = true,
  filterKey, selection, onDropTask, canDropOn, changes, onEditTask,
}) {
  const gridStyle = useMemo(() => taskGridStyle(columnIds, Boolean(selection)), [columnIds, selection]);
  const headers = [...taskColumnHeaders(columnIds), MENU_COLUMN];
  const selectAll = selection
    ? {
        id: "bulk",
        label: "Select",
        header: (
          <RowCheckbox
            checked={selection.allVisibleSelected}
            onCheckedChange={selection.toggleAllVisible}
            ariaLabel={`Select all ${tasks.length} tasks`}
            disabled={tasks.length === 0}
          />
        ),
      }
    : null;
  const groups = groupBy === "none" ? [] : groupTasks(tasks, groupBy, new Date());

  const rowProps = (task) => ({
    task,
    columns: columnIds,
    gridStyle,
    showProject,
    isSelected: selection?.isSelected(task.id),
    onToggle: selection?.toggle,
    isDraggable: Boolean(onDropTask),
    changes,
    onEdit: onEditTask,
  });

  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : tasks.length}
      toolbar={tools}
      gridStyle={gridStyle}
      columns={selectAll ? [selectAll, ...headers] : headers}
      contentMinWidthPx={columnIds.length * TASK_COLUMN_MIN_PX}
      paginated={groupBy === "none"}
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
    >
      {groupBy === "none"
        ? tasks.map((task) => <TaskRow key={task.id} {...rowProps(task)} />)
        : groups.map((group) => (
            <TaskGroup
              key={`${groupBy}-${group.id}`}
              group={group}
              filterKey={filterKey}
              rowProps={rowProps}
              onDropTask={onDropTask && canDropOn(group.id) ? onDropTask : undefined}
            />
          ))}
    </DataTable>
  );
}
