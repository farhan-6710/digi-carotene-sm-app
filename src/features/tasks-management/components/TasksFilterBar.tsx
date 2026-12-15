import { TaskListFilters } from "@/features/tasks-management/components/TaskListFilters";
import type { TasksFilterBarProps } from "@/features/tasks-management/types/tasksFilterBar";

/** The filters shared by the List and the Board. */
export function TasksFilterBar(props: TasksFilterBarProps) {
  const { isLoading, searchQuery, onSearchQueryChange, sort, onSortChange, statusFilter, onStatusFilterChange } = props;

  return (
    <TaskListFilters
      isLoading={isLoading}
      searchQuery={searchQuery}
      onSearchQueryChange={onSearchQueryChange}
      sort={sort}
      onSortChange={onSortChange}
      statusFilter={statusFilter}
      onStatusFilterChange={onStatusFilterChange}
      advanced={{ filters: props.advancedFilters, onChange: props.onAdvancedFiltersChange }}
      scope={{
        clientFilter: props.clientFilter,
        onClientFilterChange: props.onClientFilterChange,
        clientOptions: props.clientOptions,
        projectFilter: props.projectFilter,
        onProjectFilterChange: props.onProjectFilterChange,
        projectOptions: props.projectOptions,
      }}
    />
  );
}
