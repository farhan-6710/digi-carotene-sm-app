import type { TaskSortId } from "@/features/tasks-management/constants/taskSort";
import type { TaskStatusFilterId } from "@/features/tasks-management/constants/taskStatusFilter";
import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import type { TaskType } from "@/features/tasks-management/types/quickAdd";
import type { TaskPriority } from "@/features/tasks-management/types/types";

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

export type TaskTypeSelectProps = {
  value: TaskType;
  onChange: (type: TaskType) => void;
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

/** Client and project pickers, shown only on the team tasks page. */
type TaskListScopeFilters = {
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
  /** Assignee, reviewer, raised-by, priority and due filters (team All tasks page). */
  advanced?: TaskAdvancedFiltersProps;
};

export type TaskDueFilterId = "overdue" | "today" | "tomorrow" | "this_week" | "next_week" | "no_date";

/** Filters beyond status and project. Within one list the match is "any of"; across filters "all of". */
export type TaskFilters = {
  /** Team member ids, or `me`. */
  assignees: string[];
  reviewers: string[];
  raisedBy: string[];
  priorities: string[];
  due: TaskDueFilterId | "";
};

export type TaskAdvancedFiltersProps = {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  disabled?: boolean;
};
