import type { TaskAttachment } from "@/features/tasks-management/types/attachments";
import type { TaskKeyInfo } from "@/features/tasks-management/types/taskKeys";
import type { TaskMessage, TaskMemberRef } from "@/features/tasks-management/types/types";
import type { TaskChatMentionRole } from "@/features/tasks-management/constants/taskChatMentionRoles";

export type TaskChatProps = {
  messages: TaskMessage[];
  currentTeamMemberId: string | null;
  /** When the viewer is a client portal user. */
  currentClientId?: string | null;
  /** Raiser, assignee, dependencies, client, PM, admins (for @mentions). */
  chatParticipants: TaskChatParticipant[];
  /** Parent-task subtasks for `/` mentions. */
  subtasks?: Array<{ id: string; title: string }>;
  /** Card heading. Default: Task chat. */
  title?: string;
  /** Card helper text under the heading. */
  description?: string;
  /** Composer placeholder. */
  placeholder?: string;
  /** Empty people-picker hint. */
  emptyPeopleMessage?: string;
  /** When false, `/` subtask mentions are disabled (project chat). */
  enableSubtaskMentions?: boolean;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onRefresh: () => void;
  /** Scrolls to this comment once, instead of the bottom (the first unread). */
  scrollToCommentId?: string | null;
  isSending: boolean;
  isRefreshing?: boolean;
  editingMessageId?: string | null;
  /** Reply to a comment (task comments only; undefined hides the Reply button). */
  onReplyMessage?: (message: TaskMessage) => void;
  /** The comment being replied to, shown above the composer. */
  replyingTo?: TaskMessage | null;
  onCancelReply?: () => void;
  onEditMessage?: (message: TaskMessage) => void;
  onCancelEdit?: () => void;
  onDeleteMessage?: (messageId: string) => void;
  deleteConfirmOpen?: boolean;
  onDeleteConfirmOpenChange?: (open: boolean) => void;
  onConfirmDelete?: () => void | Promise<void>;
  isDeleting?: boolean;
  /** Files chosen for the next comment; the paperclip shows only when `onPickFiles` is set. */
  pendingFiles?: File[];
  onPickFiles?: (files: File[]) => void;
  onRemoveFile?: (index: number) => void;
  /** Files on this task's comments, for showing under each comment. */
  attachments?: TaskAttachment[];
};

export type TaskChatMessageProps = {
  message: TaskMessage;
  isMine: boolean;
  isEditing: boolean;
  /** Shows "Comment deleted" instead of the text. */
  isDeletedMarker?: boolean;
  canDelete: boolean;
  participantNames: string[];
  subtaskTitles: string[];
  /** Task-key chips render when set. */
  keyInfo?: Record<string, TaskKeyInfo>;
  /** Files attached to this comment. */
  attachments?: TaskAttachment[];
  disabled?: boolean;
  onReply?: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export type TaskChatParticipant = {
  id: string;
  member_name: string;
  roles: TaskChatMentionRole[];
  /** Distinguishes client vs team member ids for mention storage. */
  kind: "team" | "client";
};

export type TaskChatSubtaskOption = {
  id: string;
  title: string;
};

export type BuildTaskChatParticipantsOptions = {
  /** All team members with team_role = admin. */
  admins?: TaskMemberRef[];
  excludeMemberId?: string | null;
};

export type ActiveMention = {
  /** Start index of the `@` or `/` in the draft. */
  startIndex: number;
  /** Text typed after the trigger (may be empty). */
  query: string;
  kind: "person" | "subtask";
};

export type MessagePart = {
  text: string;
  isMention: boolean;
  isSubtaskMention?: boolean;
};
