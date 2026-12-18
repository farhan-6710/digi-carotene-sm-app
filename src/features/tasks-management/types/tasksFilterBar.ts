import type { TaskStatusFilterId } from "@/features/tasks-management/constants/taskStatusFilter";
import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import type { TaskFilters } from "@/features/tasks-management/types/taskFilters";
import type { FilterMenuOption } from "@/shared/types/filterControls";

/** What the All tasks filter row reads and writes; the List and the Board share it. */
export type TasksFilterBarProps = {
  isLoading: boolean;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  statusFilter: TaskStatusFilterId;
  /** The Board: its columns are the statuses, so the Status filter is hidden and not counted. */
  hideStatusFilter?: boolean;
  onStatusFilterChange: (filter: TaskStatusFilterId) => void;
  clientFilter: string;
  onClientFilterChange: (clientId: string) => void;
  clientOptions: FilterMenuOption[];
  projectFilter: string;
  onProjectFilterChange: (projectKey: string) => void;
  projectOptions: FilterMenuOption[];
  /** "Raised by me" / "Raised for me" scope, picked from Views and shown as a chip. */
  tab: TaskTabId;
  onTabChange: (tab: TaskTabId) => void;
  advancedFilters: TaskFilters;
  onAdvancedFiltersChange: (filters: TaskFilters) => void;
  /** Resets search and every filter in one URL write. */
  onClearAll: () => void;
};

/** People choices for the people filters, "Me" first. */
export type TaskFilterPeople = {
  people: FilterMenuOption[];
  reviewers: FilterMenuOption[];
};

export type TaskMoreFiltersProps = TasksFilterBarProps & TaskFilterPeople;

export type TaskFilterCounts = {
  /** Status, assignee, project and due (always visible). */
  primary: number;
  /** Client, reviewer, raised by and priority (behind "Filters"). */
  more: number;
  /** Everything above plus the Raised by / for me scope and search. */
  total: number;
};
