import type { TaskPriority } from "@/features/tasks-management/types/types";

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
  priority: TaskPriority;
  isOverdue: boolean;
  canEdit: boolean;
  pagePath?: string;
  onSave: (patch: TaskFieldPatch, previous: TaskFieldPatch) => void;
  onDelete?: () => Promise<void>;
  onDuplicate?: () => Promise<void>;
};

export type TaskTitleProps = { title: string; canEdit: boolean; onSave: (title: string) => void };

export type TaskMenuProps = Pick<TaskHeaderProps, "taskKey" | "onDelete" | "onDuplicate">;

export type QuickSubtaskProps = { onAdd: (title: string) => Promise<boolean> };
