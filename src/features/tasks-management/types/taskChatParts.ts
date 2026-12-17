import type { KeyboardEvent, RefObject } from "react";
import type { ActiveMention, TaskChatParticipant, TaskChatSubtaskOption } from "@/features/tasks-management/types/taskChat";
import type { TaskAttachment } from "@/features/tasks-management/types/attachments";
import type { CommentThread, TaskKeyInfo } from "@/features/tasks-management/types/taskKeys";
import type { TaskMessage } from "@/features/tasks-management/types/types";

export type UseTaskChatOptions = {
  taskId: string;
  chatParticipants: TaskChatParticipant[];
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UseTaskChatMentionsOptions = {
  draft: string;
  onDraftChange: (value: string) => void;
  chatParticipants: TaskChatParticipant[];
  subtasks: TaskChatSubtaskOption[];
  currentTeamMemberId: string | null;
  currentClientId: string | null;
  enableSubtaskMentions: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
};

export type TaskChatHeaderProps = {
  title: string;
  description: string;
  onRefresh: () => void;
  isRefreshing: boolean;
  disabled: boolean;
};

export type TaskChatMessageListProps = {
  threads: CommentThread[];
  currentTeamMemberId: string | null;
  currentClientId: string | null;
  /** Admins and managers may delete any comment. */
  canModerate: boolean;
  editingMessageId: string | null;
  participantNames: string[];
  subtaskTitles: string[];
  keyInfo?: Record<string, TaskKeyInfo>;
  /** Comment id -> its files. */
  attachmentsByComment?: Record<string, TaskAttachment[]>;
  disabled: boolean;
  onReplyMessage?: (message: TaskMessage) => void;
  onEditMessage?: (message: TaskMessage) => void;
  onDeleteMessage?: (messageId: string) => void;
};

export type TaskChatMentionPickerProps = {
  activeMention: ActiveMention | null;
  personOptions: TaskChatParticipant[];
  subtaskOptions: TaskChatSubtaskOption[];
  highlightIndex: number;
  emptyPeopleMessage: string;
  isClientPortal: boolean;
  onPickPerson: (member: TaskChatParticipant) => void;
  onPickSubtask: (subtask: TaskChatSubtaskOption) => void;
};

export type TaskChatComposerProps = {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  draft: string;
  placeholder: string;
  isEditing: boolean;
  replyingToName?: string | null;
  onCancelReply?: () => void;
  isSending: boolean;
  disabled: boolean;
  pendingFiles?: File[];
  onPickFiles?: (files: File[]) => void;
  onRemoveFile?: (index: number) => void;
  onDraftChange: (value: string) => void;
  onCursorChange: (text: string, cursorIndex: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onCancelEdit?: () => void;
};

export type TaskChatMessageBodyProps = {
  body: string;
  participantNames: string[];
  subtaskTitles: string[];
  isMine: boolean;
  /** Task keys render as chips when set (team portal only). */
  keyInfo?: Record<string, TaskKeyInfo>;
};

export type TaskChatFilePickerProps = {
  files: File[];
  disabled: boolean;
  onPick: (files: File[]) => void;
  onRemove: (index: number) => void;
};

export type TaskChatDeleteConfirmProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  onConfirm: () => void | Promise<void>;
};
