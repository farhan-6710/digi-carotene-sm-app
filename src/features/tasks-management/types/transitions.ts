import type { Task, TaskMemberRef, TaskStatus } from "@/features/tasks-management/types/types";

export type TaskActionId =
  | "start"
  | "send_for_review"
  | "approve"
  | "request_changes"
  | "wait_on_client"
  | "block"
  | "resume"
  | "complete"
  | "reopen"
  | "cancel";

/** How a person completes a task past its open blockers or subtasks. */
export type CompletionOverride = "complete_anyway" | "leave_open";

/** Which kinds of open item stopped a completion. */
export type OpenItems = { blockers: boolean; subtasks: boolean };

export type TaskTransition = {
  id: TaskActionId;
  label: string;
  from: TaskStatus[];
  /** The status the task ends in. */
  to: TaskStatus;
  /** Who may run it, besides managers and admins, who may run every action. */
  who: "assignee" | "reviewer" | "raiser";
  /** What the person must fill in first. */
  input?: "note" | "reviewer";
};

/** The parts of a task or subtask that decide which actions are offered. */
export type ActionTask = Pick<Task, "id" | "status" | "assignees" | "title"> & {
  reviewer_id: string | null;
  created_by_team_member_id: string | null;
};

export type ActionViewer = { teamMemberId: string | null; isManager: boolean };

export type TaskActionsProps = {
  task: ActionTask;
  projectManagerId: string | null;
  onDone: () => Promise<void>;
};

export type TaskActionModalProps = {
  action: TaskTransition | null;
  note: string;
  onNoteChange: (note: string) => void;
  reviewerId: string;
  onReviewerChange: (reviewerId: string) => void;
  reviewers: TaskMemberRef[];
  isSaving: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  /** Set when open blockers or subtasks stopped the completion. */
  blocked: CompletionBlock | null;
  onOverride: (override: CompletionOverride) => Promise<void>;
  onBlockedClose: () => void;
};

export type CompletionBlock = { message: string; options: CompletionOverride[] };

export type CompletionOverrideModalProps = Pick<TaskActionModalProps, "blocked" | "isSaving" | "onOverride" | "onBlockedClose">;
