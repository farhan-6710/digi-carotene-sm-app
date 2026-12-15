import type { ReactNode } from "react";
import type { useSubtaskDialog } from "@/features/tasks-management/hooks/useSubtaskDialog";
import type { TaskViewProps } from "@/features/tasks-management/types/taskView";
import type { useTaskDetail } from "@/features/tasks-management/hooks/useTaskDetail";
import type { Task } from "@/features/tasks-management/types/types";

export type TaskRef = { id: string; parent_id: string | null; key: string };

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

export type TaskDrawerTabId = "details" | "comments" | "activity";

export type TaskActivityListProps = { taskId: string; version: number };

export type DrawerTabsProps = {
  detail: ReturnType<typeof useTaskDetail>;
  task: Task;
  /** Drawer only: the details column, shown as the first tab. */
  details?: ReactNode;
};

export type TaskViewBodyProps = TaskViewProps & { detail: ReturnType<typeof useTaskDetail>; task: Task };

export type SubtaskEditDialogProps = {
  parentTask: Task;
  dialog: ReturnType<typeof useSubtaskDialog>["dialog"];
};
