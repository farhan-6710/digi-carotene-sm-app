import type { TasksTableProps } from "@/features/tasks-management/types/components";

/** What the List and the Board both read: search, sort, status, client, project and the advanced filters. */
export type TasksFilterBarProps = Pick<
  TasksTableProps,
  | "isLoading" | "searchQuery" | "onSearchQueryChange" | "sort" | "onSortChange" | "statusFilter" | "onStatusFilterChange"
  | "clientFilter" | "onClientFilterChange" | "clientOptions" | "projectFilter" | "onProjectFilterChange" | "projectOptions"
  | "advancedFilters" | "onAdvancedFiltersChange"
>;
