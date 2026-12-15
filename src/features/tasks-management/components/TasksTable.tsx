import { useMemo } from "react";

import { TasksFilterBar } from "@/features/tasks-management/components/TasksFilterBar";
import { TasksTableHeaderAside } from "@/features/tasks-management/components/TasksTableHeaderAside";
import { TaskGroupHeader } from "@/features/tasks-management/components/TaskGroupHeader";
import { TaskListRow } from "@/features/tasks-management/components/TaskListRow";
import { TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { DEFAULT_TASK_STATUS_FILTER } from "@/features/tasks-management/constants/taskStatusFilter";
import { TASK_COLUMN_MIN_PX } from "@/features/tasks-management/constants/taskColumns";
import { tasksDirectoryConfig } from "@/features/tasks-management/constants/tasksDirectory";
import { countActiveFilters } from "@/features/tasks-management/utils/taskFilters";
import type { TasksTableProps } from "@/features/tasks-management/types/components";
import type { TasksListLayoutProps } from "@/features/tasks-management/types/taskList";
import { groupTasks } from "@/features/tasks-management/utils/taskGrouping";
import { taskColumnHeaders, taskGridStyle } from "@/features/tasks-management/utils/taskListLayout";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

export function TasksTable(props: TasksTableProps & TasksListLayoutProps) {
  const {
    tasks, isLoading, canEditTask, canDelete = false,
    selectedIds = [], allVisibleSelected = false, isDeleting = false,
    onToggleSelect, onToggleAllVisible, onClearSelection, onBulkDelete, onEditTask,
    searchQuery, statusFilter, clientFilter, projectFilter, tab, onTabChange, advancedFilters, columnIds, groupBy,
  } = props;

  const selectable = Boolean(onToggleSelect);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const hasFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== DEFAULT_TASK_STATUS_FILTER ||
    clientFilter !== TASKS_ALL_CLIENTS ||
    projectFilter !== TASKS_ALL_PROJECTS ||
    countActiveFilters(advancedFilters) > 0;

  const gridStyle = useMemo(() => taskGridStyle(columnIds, selectable), [columnIds, selectable]);
  const groups = useMemo(() => groupTasks(tasks, groupBy, new Date()), [tasks, groupBy]);
  const columns = useBulkSelectColumns(taskColumnHeaders(columnIds), {
    enabled: selectable,
    allVisibleSelected,
    onToggleAllVisible,
    ariaLabel: "Select all tasks",
    disabled: isLoading || tasks.length === 0,
  });

  return (
    <DirectoryTable
      title={tasksDirectoryConfig.title}
      description={tasksDirectoryConfig.description}
      gridClass=""
      gridStyle={gridStyle}
      contentMinWidthPx={columnIds.length * TASK_COLUMN_MIN_PX}
      paginated={groupBy === "none"}
      columns={columns}
      emptyMessage={
        hasFilters ? "No tasks match those filters." : tasksDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      headerAside={
        <TasksTableHeaderAside
          canDelete={canDelete}
          selectedCount={selectedIds.length}
          isDeleting={isDeleting}
          isLoading={isLoading}
          tab={tab}
          onTabChange={onTabChange}
          onClearSelection={onClearSelection}
          onBulkDelete={onBulkDelete}
        />
      }
      filters={<TasksFilterBar {...props} />}
    >
      {groups.flatMap((group) => [
        group.label ? <TaskGroupHeader key={`group-${group.id}`} label={group.label} count={group.tasks.length} /> : null,
        ...group.tasks.map((task) => (
          <TaskListRow
            key={task.id}
            task={task}
            columns={columnIds}
            gridStyle={gridStyle}
            canEdit={canEditTask(task)}
            selectable={selectable}
            selected={selectedSet.has(task.id)}
            onToggleSelect={onToggleSelect}
            onEdit={onEditTask}
          />
        )),
      ])}
    </DirectoryTable>
  );
}
