import type { TaskMessage } from "@/features/tasks-management/types/types";

/** A table the task realtime channel watches. */
export type TaskRealtimeTable = "tasks" | "task_comments";

export type TaskRealtimeOptions = {
  /** One task: its row and its comments. Omit for every task (lists). */
  taskId?: string;
  onChange: (table: TaskRealtimeTable) => void;
};

export type UseTaskRealtimeOptions = {
  /** One task: its row and its comments. Omit for every task (lists). */
  taskId?: string;
  onTaskChange: () => void;
  /** Defaults to telling open list badges to reload their unread counts. */
  onCommentChange?: () => void;
};

export type UseTaskCommentReadsOptions = {
  taskId: string;
  teamMemberId: string | null;
  messages: TaskMessage[];
  /** True while the comments are on screen. */
  enabled: boolean;
};
