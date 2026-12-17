import type { ReactNode } from "react";
import type { TaskPriority, TaskStatus } from "@/features/tasks-management/types/types";

export type TaskViewProps = {
  taskId: string;
  /** `DC-12` */
  taskKey: string;
  /** Link to the full page; absent when already on it. */
  pagePath?: string;
  /** Reload the list behind the view. */
  onChanged: () => Promise<void>;
  onDeleted: () => void;
};

export type SubtaskViewProps = TaskViewProps & { parentId: string };

export type TaskFieldPatch = { title?: string; priority?: TaskPriority };

export type TaskHeaderProps = {
  taskKey: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Lifecycle buttons (`TaskActions`). */
  actions: ReactNode;
  onEdit?: () => void;
  isOverdue: boolean;
  canEdit: boolean;
  pagePath?: string;
  onSave: (patch: TaskFieldPatch, previous: TaskFieldPatch) => Promise<void>;
  onDelete?: () => Promise<void>;
  onDuplicate?: () => Promise<void>;
};

export type TaskTitleProps = {
  title: string;
  canEdit: boolean;
  isSaving?: boolean;
  onSave: (title: string) => Promise<void>;
};

export type TaskMenuProps = Pick<TaskHeaderProps, "taskKey" | "onDelete" | "onDuplicate">;

export type TaskMenuBusy = "delete" | "duplicate" | null;

export type QuickSubtaskProps = { onAdd: (title: string) => Promise<boolean> };
