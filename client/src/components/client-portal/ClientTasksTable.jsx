import { ClientTasksTableRow } from "@/components/client-portal/ClientTasksTableRow";
import { clientTasksDirectoryConfig } from "@/constants/client-portal/tasksDirectory";
import { TaskListFilters } from "@/components/tasks/TaskListFilters";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { DataTable } from "@/components/shared/DataTable";

export function ClientTasksTable({
  tasks,
  isLoading,
  searchQuery,
  onSearchQueryChange,
  sort,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
}) {
  const hasFilters =
    Boolean(searchQuery.trim()) || statusFilter !== DEFAULT_TASK_STATUS_FILTER;

  return (
    <DataTable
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
    </DataTable>
  );
}
