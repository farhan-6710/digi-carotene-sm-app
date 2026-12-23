import { ClientTasksTableRow } from "@/components/client-portal/ClientTasksTableRow";
import { CLIENT_TASKS_TABLE } from "@/constants/client-portal/tasksTable";
import { TaskListFilters } from "@/components/tasks/TaskListFilters";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { DataTable } from "@/components/shared/DataTable";

// The tasks of a client, with search, sorting and a status filter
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
      title={CLIENT_TASKS_TABLE.title}
      description={CLIENT_TASKS_TABLE.description}
      gridClass={CLIENT_TASKS_TABLE.gridClass}
      columns={CLIENT_TASKS_TABLE.columns}
      emptyPicture={hasFilters ? "nothing-found" : "no-tasks"}
      emptyMessage={
        hasFilters
          ? "No tasks match those filters."
          : CLIENT_TASKS_TABLE.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      actions={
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
