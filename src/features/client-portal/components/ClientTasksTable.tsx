import { ClientTasksTableRow } from "@/features/client-portal/components/ClientTasksTableRow";
import { clientTasksDirectoryConfig } from "@/features/client-portal/constants/tasksDirectory";
import { TaskListFilters } from "@/features/tasks-management/components/TaskListFilters";
import type { ClientTasksTableProps } from "@/features/client-portal/types/components";
import { DEFAULT_TASK_STATUS_FILTER } from "@/features/tasks-management/constants/taskStatusFilter";
import { DirectoryTable } from "@/shared/components/DirectoryTable";

export function ClientTasksTable({
  tasks,
  isLoading,
  searchQuery,
  onSearchQueryChange,
  sort,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
}: ClientTasksTableProps) {
  const hasFilters =
    Boolean(searchQuery.trim()) || statusFilter !== DEFAULT_TASK_STATUS_FILTER;

  return (
    <DirectoryTable
      title={clientTasksDirectoryConfig.title}
      description={clientTasksDirectoryConfig.description}
      gridClass={clientTasksDirectoryConfig.gridClass}
      columns={clientTasksDirectoryConfig.columns}
      emptyMessage={
        hasFilters
          ? "No tasks match those filters."
          : clientTasksDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      filters={
        <TaskListFilters
          isLoading={isLoading}
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
          sort={sort}
          onSortChange={onSortChange}
        />
      }
    >
      {tasks.map((task) => (
        <ClientTasksTableRow key={task.id} task={task} />
      ))}
    </DirectoryTable>
  );
}
