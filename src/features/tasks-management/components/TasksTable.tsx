import { useMemo } from "react";

import { TasksFilterBar } from "@/features/tasks-management/components/TasksFilterBar";
import { TasksTableHeaderAside } from "@/features/tasks-management/components/TasksTableHeaderAside";
import { TasksTableRow } from "@/features/tasks-management/components/TasksTableRow";
import { TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { DEFAULT_TASK_STATUS_FILTER } from "@/features/tasks-management/constants/taskStatusFilter";
import {
  TASKS_BULK_GRID_CLASS,
  tasksColumns,
  tasksDirectoryConfig,
} from "@/features/tasks-management/constants/tasksDirectory";
import { countActiveFilters } from "@/features/tasks-management/utils/taskFilters";
import type { TasksTableProps } from "@/features/tasks-management/types/components";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

export function TasksTable(props: TasksTableProps) {
  const {
    tasks, isLoading, canEditTask, canDelete = false,
    selectedIds = [], allVisibleSelected = false, isDeleting = false,
    onToggleSelect, onToggleAllVisible, onClearSelection, onBulkDelete, onEditTask,
    searchQuery, statusFilter, clientFilter, projectFilter, tab, onTabChange, advancedFilters,
  } = props;

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const hasFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== DEFAULT_TASK_STATUS_FILTER ||
    clientFilter !== TASKS_ALL_CLIENTS ||
    projectFilter !== TASKS_ALL_PROJECTS ||
    countActiveFilters(advancedFilters) > 0;

  const columns = useBulkSelectColumns(tasksColumns, {
    enabled: canDelete,
    allVisibleSelected,
    onToggleAllVisible,
    ariaLabel: "Select all tasks",
    disabled: isLoading || tasks.length === 0,
  });

  return (
    <DirectoryTable
      title={tasksDirectoryConfig.title}
      description={tasksDirectoryConfig.description}
      gridClass={canDelete ? TASKS_BULK_GRID_CLASS : tasksDirectoryConfig.gridClass}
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
      {tasks.map((task) => (
        <TasksTableRow
          key={task.id}
          task={task}
          canEdit={canEditTask(task)}
          canDelete={canDelete}
          selected={selectedSet.has(task.id)}
          onToggleSelect={onToggleSelect}
          onEdit={onEditTask}
        />
      ))}
    </DirectoryTable>
  );
}
