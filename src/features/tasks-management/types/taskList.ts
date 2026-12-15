import type { CSSProperties } from "react";

import type { TASK_GROUPS } from "@/features/tasks-management/constants/taskGrouping";
import type { Task } from "@/features/tasks-management/types/types";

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
};

export type TaskListCardProps = Pick<TaskListRowProps, "task" | "canEdit" | "selected" | "onToggleSelect" | "onEdit">;

export type TaskDueTextProps = { task: Task; className?: string };

export type TaskListCellProps = { task: Task; column: TaskColumnId };

export type TaskGroupHeaderProps = { label: string; count: number };

export type MutedCellProps = { text: string };
