import type { Task } from "@/features/tasks-management/types/types";
import type { TaskActionId } from "@/features/tasks-management/types/transitions";

export type TaskBulkAction = "status" | "priority" | "due" | "reviewer" | "project" | "assignee" | "restore";

/** What the database returns for one task. `previous` is what an undo needs. */
export type TaskBulkResult = {
  task_id: string;
  ok: boolean;
  error: string | null;
  previous: Record<string, unknown> | null;
};

/** Old values by task id, sent back with the `restore` action. */
export type TaskBulkSnapshot = Record<string, Record<string, unknown>>;

export type TaskBulkSummary = { done: number; failed: { id: string; error: string }[] };

/** The change a bulk status action asks for once, for every selected task. */
export type TaskBulkStatusInput = { action: TaskActionId; note?: string; reviewerId?: string };

/** Who is picking, so the tasks they may transition can be worked out. */
export type TaskBulkViewer = { teamMemberId: string | null; isAdminOrManager: boolean };

export type TaskBulkPickKind = "assignee" | "reviewer" | "project" | "due";

/** Everything the pick dialog can ask for; each kind reads its own fields. */
export type TaskBulkPickState = {
  personId: string;
  assignMode: "replace" | "add";
  projectKey: string;
  dueMode: "set" | "shift";
  date: string;
  shift: string;
};

export type TaskBulkPickDialogProps = {
  kind: TaskBulkPickKind;
  count: number;
  isBusy: boolean;
  onApply: (kind: TaskBulkPickDialogProps["kind"], payload: Record<string, unknown>) => Promise<boolean>;
  onClose: () => void;
};

export type TaskBulkBarProps = {
  /** The selected tasks, in list order. */
  tasks: Task[];
  reload: () => Promise<void>;
  onClear: () => void;
  canDelete: boolean;
  isDeleting: boolean;
  onDelete: () => Promise<void>;
};
