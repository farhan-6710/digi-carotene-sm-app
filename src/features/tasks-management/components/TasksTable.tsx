import { useMemo } from "react";

import { TaskGroupHeader } from "@/features/tasks-management/components/TaskGroupHeader";
import { TaskListCard } from "@/features/tasks-management/components/TaskListCard";
import { TaskListRow } from "@/features/tasks-management/components/TaskListRow";
import { TASK_COLUMN_MIN_PX } from "@/features/tasks-management/constants/taskColumns";
import { tasksDirectoryConfig } from "@/features/tasks-management/constants/tasksDirectory";
import type { TasksTableProps } from "@/features/tasks-management/types/components";
import type { TasksListLayoutProps } from "@/features/tasks-management/types/taskList";
import { groupTasks } from "@/features/tasks-management/utils/taskGrouping";
import { taskColumnHeaders, taskGridStyle } from "@/features/tasks-management/utils/taskListLayout";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

/** All tasks as a grouped table (cards below md). Bulk actions take the card header while rows are selected. */
export function TasksTable(props: TasksTableProps & TasksListLayoutProps) {
  const { title, tasks, isLoading, hasFilters, canEditTask, selectedIds, allVisibleSelected, onToggleSelect, onToggleAllVisible, onEditTask, bulkBar, columnIds, groupBy } = props;

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const gridStyle = useMemo(() => taskGridStyle(columnIds, true), [columnIds]);
  const groups = useMemo(() => groupTasks(tasks, groupBy, new Date()), [tasks, groupBy]);
  const columns = useBulkSelectColumns(taskColumnHeaders(columnIds), {
    enabled: true,
    allVisibleSelected,
    onToggleAllVisible,
    ariaLabel: "Select all tasks",
    disabled: isLoading || tasks.length === 0,
  });
  const emptyMessage = hasFilters ? "No tasks match those filters." : tasksDirectoryConfig.emptyMessage;
  const rowProps = (task: (typeof tasks)[number]) => ({
    task,
    canEdit: canEditTask(task),
    selected: selectedSet.has(task.id),
    onToggleSelect,
    onEdit: onEditTask,
  });

  return (
    <DirectoryTable
      title={title}
      description=""
      count={isLoading ? undefined : tasks.length}
      gridClass=""
      gridStyle={gridStyle}
      contentMinWidthPx={columnIds.length * TASK_COLUMN_MIN_PX}
      paginated={groupBy === "none"}
      columns={columns}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      headerAside={bulkBar}
      mobileContent={
        tasks.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">{isLoading ? "Loading tasks…" : emptyMessage}</p>
        ) : (
          groups.map((group) => (
            <div key={group.id}>
              {group.label ? <TaskGroupHeader label={group.label} count={group.tasks.length} /> : null}
              <div className="divide-y divide-border/60">
                {group.tasks.map((task) => <TaskListCard key={task.id} {...rowProps(task)} />)}
              </div>
            </div>
          ))
        )
      }
    >
      {groups.flatMap((group) => [
        group.label ? <TaskGroupHeader key={`group-${group.id}`} label={group.label} count={group.tasks.length} /> : null,
        ...group.tasks.map((task) => (
          <TaskListRow key={task.id} {...rowProps(task)} columns={columnIds} gridStyle={gridStyle} selectable />
        )),
      ])}
    </DirectoryTable>
  );
}
