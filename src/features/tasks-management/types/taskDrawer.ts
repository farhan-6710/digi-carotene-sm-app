import type { useTaskDetail } from "@/features/tasks-management/hooks/useTaskDetail";
import type { Subtask, Task } from "@/features/tasks-management/types/types";

export type TaskRef = { id: string; parent_id: string | null };

export type TaskActivity = {
  id: string;
  action: string;
  field: string | null;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
  actor: string | null;
};

export type TaskActivityRow = Omit<TaskActivity, "actor"> & {
  actor: { member_name: string } | { member_name: string }[] | null;
};

export type TaskDrawerProps = {
  /** Keys of the list behind the drawer, in order, for J / K. */
  keys: string[];
  /** Reload that list after a change in the drawer. */
  onChanged: () => Promise<void>;
};

export type DrawerTaskProps = { taskId: string; onChanged: () => Promise<void> };

export type DrawerSubtaskProps = { taskId: string; subtaskId: string; onChanged: () => Promise<void> };

export type TaskDrawerTabId = "comments" | "activity";

export type TaskActivityListProps = { taskId: string; version: number };

export type DrawerHeaderProps = { task: Pick<Task | Subtask, "title">; taskKey: string; pagePath: string };

export type DrawerTabsProps = { detail: ReturnType<typeof useTaskDetail>; task: Task };
