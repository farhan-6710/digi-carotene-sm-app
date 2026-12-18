import type { ReactNode } from "react";

import type { ProjectKind } from "@/features/sm-projects/types/types";

import type { Subtask, Task, TaskPriority, TaskStatus } from "@/features/tasks-management/types/types";
import type { TaskListDropProps } from "@/features/tasks-management/types/taskList";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";

export type TasksTableProps = {
  /** Shown under the empty message when nothing is filtered. */
  emptyAction?: DirectoryEmptyAction;
  /** Card title, e.g. "Incomplete tasks". */
  title: string;
  tasks: Task[];
  isLoading: boolean;
  hasFilters: boolean;
  canEditTask: (task: Task) => boolean;
  selectedIds: string[];
  allVisibleSelected: boolean;
  onToggleSelect: (taskId: string) => void;
  onToggleAllVisible: () => void;
  onEditTask: (task: Task) => void;
  /** Bulk actions, shown in the card header while tasks are selected. */
  bulkBar?: ReactNode;
  /** Drag rows between groups (desktop). */
  drop?: TaskListDropProps;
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

/** One card on the task view: a header bar (title, count, optional controls) and a body. */
export type TaskPanelProps = {
  title: string;
  /** Shown as a small badge after the title, e.g. "2/5" or 3. */
  count?: string | number;
  aside?: ReactNode;
  children: ReactNode;
};

export type ProjectTasksSectionProps = {
  projectId: string;
  projectKind: ProjectKind;
};
