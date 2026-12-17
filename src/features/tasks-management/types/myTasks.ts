import type { TaskViewId } from "@/features/tasks-management/constants/taskBoard";
import type { Task } from "@/features/tasks-management/types/types";

export type MyTaskSectionId = "overdue" | "today" | "upcoming" | "later" | "none" | "waiting" | "review";

export type MyTaskSection = { id: MyTaskSectionId; label: string; tasks: Task[] };

export type MyTaskSectionProps = {
  section: MyTaskSection;
  onMove: TaskMoveHandler;
  /** A row was dropped on this section. */
  onDropTask: (taskId: string, target: MoveTargetId) => void;
  /** The task whose move is saving. */
  movingId?: string | null;
};

export type MyTaskRowProps = {
  task: Task;
  /** Absent for rows that cannot be moved. */
  onMove?: TaskMoveHandler;
  /** A move is saving: the row shows a spinner and cannot be dragged. */
  isMoving?: boolean;
};

export type ViewAsPickerProps = {
  /** The person shown. */
  value: string;
  /** Who is signed in; picking them clears "view as". */
  selfId: string;
  onChange: (teamMemberId: string) => void;
};

export type MyTasksToolbarProps = {
  sections: MyTaskSection[];
  isLoading: boolean;
  viewAs: ViewAsPickerProps | null;
  view: TaskViewId;
  onViewChange: (view: TaskViewId) => void;
};

type TasksTabId = "my" | "all";

export type TasksTabsProps = { activeId: TasksTabId };

export type MoveTargetId = "today" | "upcoming" | "later";

type TaskMoveHandler = (task: Task, target: MoveTargetId) => void;

export type TaskMoveMenuProps = { task: Task; onMove: TaskMoveHandler };

export type RescheduleModalProps = {
  task: Task | null;
  reason: string;
  onReasonChange: (reason: string) => void;
  isSaving: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};
