import type { TaskViewId } from "@/features/tasks-management/constants/taskBoard";
import type { Task, TaskStatus } from "@/features/tasks-management/types/types";
import type { TaskTransition } from "@/features/tasks-management/types/transitions";

export type BoardDrop =
  | { kind: "same" }
  | { kind: "action"; action: TaskTransition }
  | { kind: "blocked" };

export type TaskBoardProps = {
  tasks: Task[];
  isLoading: boolean;
  onDropTask: (taskId: string, target: TaskStatus) => void;
  /** The card whose move is saving. */
  movingId: string | null;
  /** Columns to show; every status when absent. */
  statuses?: readonly TaskStatus[];
};

export type TaskBoardColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  draggingId: string | null;
  movingId: string | null;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
  onDropTask: (taskId: string, target: TaskStatus) => void;
  /** Mobile: no drag, a status picker on each card instead. */
  fullWidth?: boolean;
};

export type TaskBoardCardProps = {
  task: Task;
  draggable: boolean;
  /** A move is saving: spinner, no drag. */
  isMoving?: boolean;
  onDragStart?: (taskId: string) => void;
  onDragEnd?: () => void;
  /** Mobile status picker. */
  onStatusChange?: (target: TaskStatus) => void;
};

export type TasksViewSwitchProps = { value: TaskViewId; onChange: (view: TaskViewId) => void };

export type TasksBoardViewProps = {
  tasks: Task[];
  isLoading: boolean;
  hasFilters: boolean;
  reload: () => Promise<void>;
  statuses?: readonly TaskStatus[];
};
