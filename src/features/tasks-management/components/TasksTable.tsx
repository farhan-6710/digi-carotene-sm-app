import { useMemo } from "react";

import { TaskGroupHeader } from "@/features/tasks-management/components/TaskGroupHeader";
import { TaskListCard } from "@/features/tasks-management/components/TaskListCard";
import { TaskListGroup } from "@/features/tasks-management/components/TaskListGroup";
import { TaskListRow } from "@/features/tasks-management/components/TaskListRow";
import { TASK_COLUMN_MIN_PX } from "@/features/tasks-management/constants/taskColumns";
import { tasksDirectoryConfig } from "@/features/tasks-management/constants/tasksDirectory";
import type { TasksTableProps } from "@/features/tasks-management/types/components";
import type { TasksListLayoutProps } from "@/features/tasks-management/types/taskList";
import { groupTasks } from "@/features/tasks-management/utils/taskGrouping";
import { taskColumnHeaders, taskGridStyle } from "@/features/tasks-management/utils/taskListLayout";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { DirectoryTableEmpty } from "@/shared/components/DirectoryTableEmpty";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

/** Tasks as a grouped table (cards below md). Bulk actions take the card header while rows are selected; rows drag between groups on desktop. */
export function TasksTable(props: TasksTableProps & TasksListLayoutProps) {
  const { title, tasks, isLoading, hasFilters, canEditTask, selectedIds, allVisibleSelected, onToggleSelect, onToggleAllVisible, onEditTask, bulkBar, columnIds, groupBy, drop } = props;
  const emptyAction = hasFilters ? undefined : props.emptyAction;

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
      emptyAction={emptyAction}
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      headerAside={bulkBar}
      mobileContent={
        isLoading ? (
          <RowsSkeleton rows={6} className="px-4" />
        ) : tasks.length === 0 ? (
          <DirectoryTableEmpty message={emptyMessage} action={emptyAction} />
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
      {groupBy === "none"
        ? tasks.map((task) => <TaskListRow key={task.id} {...rowProps(task)} columns={columnIds} gridStyle={gridStyle} selectable />)
        : groups.map((group) => (
            <TaskListGroup key={group.id} group={group} rowProps={rowProps} columns={columnIds} gridStyle={gridStyle} drop={drop} />
          ))}
    </DirectoryTable>
  );
}
