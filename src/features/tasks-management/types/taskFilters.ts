import type { TaskSortId } from "@/features/tasks-management/constants/taskSort";
import type { TaskStatusFilterId } from "@/features/tasks-management/constants/taskStatusFilter";
import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import type { TaskPriority, TaskStatus } from "@/features/tasks-management/types/types";

export type TaskTabFilterProps = {
  value: TaskTabId;
  onChange: (tab: TaskTabId) => void;
  disabled?: boolean;
};

export type TaskStatusFilterProps = {
  value: TaskStatusFilterId;
  onChange: (filter: TaskStatusFilterId) => void;
  disabled?: boolean;
};

export type TaskClientFilterProps = {
  value: string;
  onChange: (clientId: string) => void;
  clients: { value: string; label: string }[];
  disabled?: boolean;
};

export type TaskProjectFilterProps = {
  value: string;
  onChange: (projectKey: string) => void;
  projects: { value: string; label: string }[];
  disabled?: boolean;
};

export type TaskSortSelectProps = {
  value: TaskSortId;
  onChange: (sort: TaskSortId) => void;
  disabled?: boolean;
};

export type TaskPrioritySelectProps = {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
  disabled?: boolean;
};

export type TaskStatusSelectProps = {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
};

/** Client and project pickers, shown only on the team tasks page. */
export type TaskListScopeFilters = {
  clientFilter: string;
  onClientFilterChange: (clientId: string) => void;
  clientOptions: { value: string; label: string }[];
  projectFilter: string;
  onProjectFilterChange: (projectKey: string) => void;
  projectOptions: { value: string; label: string }[];
};

export type TaskListFiltersProps = {
  isLoading: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: TaskStatusFilterId;
  onStatusFilterChange: (value: TaskStatusFilterId) => void;
  sort: TaskSortId;
  onSortChange: (value: TaskSortId) => void;
  scope?: TaskListScopeFilters;
};
