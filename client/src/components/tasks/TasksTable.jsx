import { useMemo } from "react";

import { TaskGroupHeader } from "@/components/tasks/TaskGroupHeader";
import { TaskListCard } from "@/components/tasks/TaskListCard";
import { TaskListGroup } from "@/components/tasks/TaskListGroup";
import { TaskListRow } from "@/components/tasks/TaskListRow";
import { TASK_COLUMN_MIN_PX } from "@/constants/tasks/taskColumns";
import { tasksDirectoryConfig } from "@/constants/tasks/tasksDirectory";
import { groupTasks } from "@/utils/tasks/taskGrouping";
import { taskColumnHeaders, taskGridStyle } from "@/utils/tasks/taskListLayout";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";

/** Tasks as a grouped table (cards below md). Bulk actions take the card header while rows are selected; rows drag between groups on desktop. */
export function TasksTable(props) {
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
  const rowProps = (task) => ({
    task,
    canEdit: canEditTask(task),
    selected: selectedSet.has(task.id),
    onToggleSelect,
    onEdit: onEditTask,
  });

  return (
    <DataTable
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
          <DataTableEmpty message={emptyMessage} action={emptyAction} />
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
    </DataTable>
  );
}
