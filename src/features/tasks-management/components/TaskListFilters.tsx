import { TaskAdvancedFilters } from "@/features/tasks-management/components/TaskAdvancedFilters";
import { TaskClientFilter } from "@/features/tasks-management/components/TaskClientFilter";
import { TaskProjectFilter } from "@/features/tasks-management/components/TaskProjectFilter";
import { TaskSortSelect } from "@/features/tasks-management/components/TaskSortSelect";
import { TaskStatusFilter } from "@/features/tasks-management/components/TaskStatusFilter";
import { TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { DEFAULT_TASK_STATUS_FILTER } from "@/features/tasks-management/constants/taskStatusFilter";
import type { TaskListFiltersProps } from "@/features/tasks-management/types/taskFilters";
import { countActiveFilters } from "@/features/tasks-management/utils/taskFilters";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";

/** Search, status and sort for every task list; client + project pickers when `scope` is given. */
export function TaskListFilters({
  isLoading,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sort,
  onSortChange,
  scope,
  advanced,
}: TaskListFiltersProps) {
  const activeCount =
    (scope && scope.clientFilter !== TASKS_ALL_CLIENTS ? 1 : 0) +
    (scope && scope.projectFilter !== TASKS_ALL_PROJECTS ? 1 : 0) +
    (advanced ? countActiveFilters(advanced.filters) : 0) +
    (statusFilter !== DEFAULT_TASK_STATUS_FILTER ? 1 : 0);

  return (
    <ListingFiltersChrome
      title="Task filters"
      activeCount={activeCount}
      className="w-full"
      search={
        <div className="w-full min-w-0 md:min-w-[200px] md:max-w-sm md:flex-1">
          <ListingSearchInput
            value={searchQuery}
            onChange={onSearchQueryChange}
            placeholder="Search tasks"
            disabled={isLoading}
          />
        </div>
      }
    >
      {scope ? (
        <>
          <TaskClientFilter
            value={scope.clientFilter}
            onChange={scope.onClientFilterChange}
            clients={scope.clientOptions}
            disabled={isLoading}
          />
          <TaskProjectFilter
            value={scope.projectFilter}
            onChange={scope.onProjectFilterChange}
            projects={scope.projectOptions}
            disabled={isLoading}
          />
        </>
      ) : null}
      {advanced ? <TaskAdvancedFilters {...advanced} disabled={isLoading} /> : null}
      <TaskStatusFilter value={statusFilter} onChange={onStatusFilterChange} disabled={isLoading} />
      <TaskSortSelect value={sort} onChange={onSortChange} disabled={isLoading} />
    </ListingFiltersChrome>
  );
}
