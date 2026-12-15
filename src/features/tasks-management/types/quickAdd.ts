import type { Result } from "@/shared/types/result";
import type { TASK_TYPES } from "@/features/tasks-management/constants/taskTypes";
import type { TaskPriority } from "@/features/tasks-management/types/types";

export type TaskType = (typeof TASK_TYPES)[number];

export type QuickAddDue = {
  /** `2026-12-20` */
  date: string;
  /** `5:00 PM` */
  time: string;
  /** Nothing was typed, so the end of today was used. */
  isDefault: boolean;
};

export type ParsedQuickAdd = {
  title: string;
  /** Names after `@`, not yet matched to people. */
  mentions: string[];
  priority: TaskPriority | null;
  type: TaskType | null;
  due: QuickAddDue;
};

/** The date and time found in a phrase, and what is left of it. */
export type ExtractedDue = { rest: string; date: string | null; time: string | null };

export type MentionMember = { id: string; member_name: string };

export type ResolvedMentions = { ids: string[]; problems: string[] };

export type QuickAddOpenDetail = { text: string; projectKey: string };

export type TasksQuickAddBarProps = { projectKey: string };

export type QuickAddChipsProps = {
  parsed: ParsedQuickAdd;
  /** Names of the people matched to `@words`. */
  assigneeNames: string[];
  problems: string[];
  isPast: boolean;
};

export type QuickAddDialogProps = {
  open: boolean;
  text: string;
  projectKey: string;
  parsed: Result<ParsedQuickAdd>;
  assigneeNames: string[];
  problems: string[];
  isPast: boolean;
  canSubmit: boolean;
  onOpenChange: (open: boolean) => void;
  onTextChange: (text: string) => void;
  onProjectChange: (projectKey: string) => void;
  onSubmit: () => void;
};
