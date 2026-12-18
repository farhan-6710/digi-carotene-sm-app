import type { Task } from "@/features/tasks-management/types/types";

export type ViewAsPickerProps = {
  /** The person shown. */
  value: string;
  /** Who is signed in; picking them clears "view as". */
  selfId: string;
  onChange: (teamMemberId: string) => void;
};

type TasksTabId = "my" | "all";

export type TasksTabsProps = { activeId: TasksTabId };

/** A reschedule: `days` from today in India; `label` names it in the toast. */
export type DueMoveTarget = { label: string; days: number };

export type RescheduleModalProps = {
  task: Task | null;
  reason: string;
  onReasonChange: (reason: string) => void;
  isSaving: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};
