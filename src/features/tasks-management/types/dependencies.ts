import type { Task, TaskStatus } from "@/features/tasks-management/types/types";

/** The task on the other end of a dependency link. */
export type DependencyTask = {
  id: string;
  key: string;
  title: string;
  status: TaskStatus;
  deleted_at: string | null;
};

export type TaskDependency = { id: string; other: DependencyTask };

export type TaskDependencyLists = { blockedBy: TaskDependency[]; blocking: TaskDependency[] };

export type TaskDependenciesProps = { task: Task; canEdit: boolean };

export type DependencyPickerProps = {
  /** Task ids that cannot be chosen: the task itself and what it is already blocked by. */
  excludeIds: string[];
  onPick: (taskId: string) => Promise<boolean>;
};

export type TaskBlockedLockProps = { taskId: string };

export type DependencyLinkListProps = {
  label: string;
  links: TaskDependency[];
  onRemove?: (link: TaskDependency) => void;
  isRemoving?: (link: TaskDependency) => boolean;
};
