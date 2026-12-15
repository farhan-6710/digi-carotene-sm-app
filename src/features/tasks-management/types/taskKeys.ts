import type { TaskStatus } from "@/features/tasks-management/types/types";
import type { TaskMessage } from "@/features/tasks-management/types/types";

/** What a task-key chip shows for one task. */
export type TaskKeyInfo = { id: string; key: string; title: string; status: TaskStatus };

/** A comment with its replies, oldest first. A deleted root with replies stays as a marker. */
export type CommentThread = {
  root: TaskMessage;
  replies: TaskMessage[];
  isDeleted: boolean;
};

/** A piece of comment text: plain, or a task key such as DC-142. */
export type KeyTextPart = { text: string; key: string | null };
