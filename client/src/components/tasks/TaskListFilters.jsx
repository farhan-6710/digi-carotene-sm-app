import { TaskSortSelect } from "@/components/tasks/TaskSortSelect";
import { TaskStatusFilter } from "@/components/tasks/TaskStatusFilter";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";

// Search, status and sort above the tasks of a project page and of the client portal
export function TaskListFilters({
  isLoading,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sort,
  onSortChange,
}) {
  return (
    <TableFilters
      title="Task filters"
      activeCount={statusFilter === DEFAULT_TASK_STATUS_FILTER ? 0 : 1}
      className="w-full"
      search={
        <div className="w-full min-w-0 md:min-w-[200px] md:max-w-sm md:flex-1">
          <TableSearchInput
            value={searchQuery}
            onChange={onSearchQueryChange}
            placeholder="Search tasks"
            disabled={isLoading}
          />
        </div>
      }
    >
      <TaskStatusFilter value={statusFilter} onChange={onStatusFilterChange} disabled={isLoading} />
      <TaskSortSelect value={sort} onChange={onSortChange} disabled={isLoading} />
    </TableFilters>
  );
}
