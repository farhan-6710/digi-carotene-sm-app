import type { TaskFilters } from "@/features/tasks-management/types/taskFilters";
import type { TaskSortId } from "@/features/tasks-management/constants/taskSort";
import type { TaskStatusFilterId } from "@/features/tasks-management/constants/taskStatusFilter";
import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import type { ReactNode } from "react";

import type { ProjectKind } from "@/features/sm-projects/types/types";

import type { Subtask, Task, TaskPriority, TaskStatus } from "@/features/tasks-management/types/types";

export type TasksTableProps = {
  tasks: Task[];
  isLoading: boolean;
  canEditTask: (task: Task) => boolean;
  canDelete?: boolean;
  selectedIds?: string[];
  allVisibleSelected?: boolean;
  isDeleting?: boolean;
  onToggleSelect?: (taskId: string) => void;
  onToggleAllVisible?: () => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void | Promise<void>;
  onEditTask: (task: Task) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  sort: TaskSortId;
  onSortChange: (sort: TaskSortId) => void;
  statusFilter: TaskStatusFilterId;
  onStatusFilterChange: (filter: TaskStatusFilterId) => void;
  clientFilter: string;
  onClientFilterChange: (clientId: string) => void;
  clientOptions: { value: string; label: string }[];
  projectFilter: string;
  onProjectFilterChange: (projectKey: string) => void;
  projectOptions: { value: string; label: string }[];
  tab: TaskTabId;
  onTabChange: (tab: TaskTabId) => void;
  advancedFilters: TaskFilters;
  onAdvancedFiltersChange: (filters: TaskFilters) => void;
};

export type TasksTableRowProps = {
  task: Task;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (taskId: string) => void;
  onEdit: (task: Task) => void;
  /** Override detail link (client portal uses a different path). */
  detailPath?: string;
};

export type SubtasksTableProps = {
  subtasks: Subtask[];
  isLoading: boolean;
  canEditSubtask: (subtask: Subtask) => boolean;
  onEditSubtask: (subtask: Subtask) => void;
  canAdd: boolean;
  onAddSubtask: () => void;
  buildDetailPath?: (subtaskId: string) => string;
};

export type SubtasksTableRowProps = {
  subtask: Subtask;
  canEdit: boolean;
  onEdit: (subtask: Subtask) => void;
  detailPath?: string;
};

export type TaskDetailSummaryProps = {
  task: Task;
  /** Team pages only. */
  showBlockedReason?: boolean;
};

export type SubtaskDetailSummaryProps = {
  subtask: Subtask;
  parentTaskTitle?: string;
};

export type SubtasksSectionProps = {
  parentTask: Task;
  buildDetailPath?: (subtaskId: string) => string;
  /** Client portal: subtasks can be opened but not added or edited. */
  readOnly?: boolean;
};

export type TasksSheetListProps = {
  onNavigate: () => void;
};

export type TasksSheetRowProps = {
  task: Task;
  onNavigate: () => void;
};

export type TaskPriorityBadgeProps = {
  priority: TaskPriority;
  className?: string;
};

export type TaskStatusBadgeProps = {
  status: TaskStatus;
  className?: string;
};

export type TaskDetailCardProps = {
  heading: string;
  description: string | null;
  rows: Array<{ label: string; value: ReactNode }>;
};

export type ProjectTasksSectionProps = {
  projectId: string;
  projectKind: ProjectKind;
};
