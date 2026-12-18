import type { CSSProperties } from "react";

import type { TASK_GROUPS } from "@/features/tasks-management/constants/taskGrouping";
import type { useTasksWorkspace } from "@/features/tasks-management/hooks/useTasksWorkspace";
import type { DueMoveTarget, TasksTabsProps, ViewAsPickerProps } from "@/features/tasks-management/types/myTasks";
import type { Task, TaskPriority, TaskStatus } from "@/features/tasks-management/types/types";

export type TaskColumnId =
  | "key" | "title" | "project" | "raised_by" | "assignees" | "priority" | "due" | "status" | "updated";

export type TaskGroupId = (typeof TASK_GROUPS)[number];

export type TaskDueBucket = "overdue" | "today" | "tomorrow" | "this_week" | "next_week" | "later" | "earlier" | "no_date";

export type TaskGroup = { id: string; label: string; tasks: Task[] };

/** How the All tasks list looks: which columns, and how rows are grouped. */
export type TasksListLayoutProps = {
  columnIds: TaskColumnId[];
  groupBy: TaskGroupId;
};

export type TasksListControlsProps = TasksListLayoutProps & {
  onGroupByChange: (group: TaskGroupId) => void;
  onColumnIdsChange: (columns: TaskColumnId[]) => void;
};

export type TaskListRowProps = {
  task: Task;
  columns: TaskColumnId[];
  gridStyle: CSSProperties;
  canEdit: boolean;
  selectable: boolean;
  selected: boolean;
  onToggleSelect?: (taskId: string) => void;
  onEdit: (task: Task) => void;
  /** Desktop drag onto another group. */
  draggable?: boolean;
  /** A move is saving: the row dims and cannot be dragged. */
  isMoving?: boolean;
};

export type TaskListCardProps = Pick<TaskListRowProps, "task" | "canEdit" | "selected" | "onToggleSelect" | "onEdit">;

export type TaskDueTextProps = { task: Task; className?: string };

export type TaskListCellProps = { task: Task; column: TaskColumnId };

export type TaskGroupHeaderProps = { label: string; count: number };

export type MutedCellProps = { text: string };

/** What dropping a row on a list group changes. */
export type ListDropTarget =
  | { kind: "status"; status: TaskStatus }
  | { kind: "priority"; priority: TaskPriority }
  | { kind: "due"; due: DueMoveTarget };

export type TaskListDropProps = {
  /** Null when the group takes no drops (assignee, project, no grouping, past due groups). */
  dropTargetFor: (groupId: string) => ListDropTarget | null;
  onDropTask: (taskId: string, groupId: string) => void;
  /** The row whose move is saving. */
  movingId: string | null;
};

export type TaskListGroupProps = {
  group: TaskGroup;
  rowProps: (task: Task) => Omit<TaskListRowProps, "columns" | "gridStyle" | "selectable">;
  columns: TaskColumnId[];
  gridStyle: CSSProperties;
  drop?: TaskListDropProps;
};

/** The tasks a list page works on, and how to reload them. */
export type TasksSource = {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  reload: () => Promise<void>;
};

export type TasksWorkspaceState = ReturnType<typeof useTasksWorkspace>;

export type TasksWorkspaceProps = {
  source: TasksSource;
  activeTab: TasksTabsProps["activeId"];
  description: string;
  /** Admins and managers on My Tasks: whose tasks are shown. */
  viewAs?: ViewAsPickerProps | null;
};

export type TasksWorkspaceTableProps = { workspace: TasksWorkspaceState };
