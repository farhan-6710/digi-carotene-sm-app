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
  isSending: boolean;
  isRefreshing?: boolean;
  editingMessageId?: string | null;
  onEditMessage?: (message: TaskMessage) => void;
  onCancelEdit?: () => void;
  onDeleteMessage?: (messageId: string) => void;
  deleteConfirmOpen?: boolean;
  onDeleteConfirmOpenChange?: (open: boolean) => void;
  onConfirmDelete?: () => void | Promise<void>;
  isDeleting?: boolean;
};

export type TaskChatMessageProps = {
  message: TaskMessage;
  isMine: boolean;
  isEditing: boolean;
  participantNames: string[];
  subtaskTitles: string[];
  disabled?: boolean;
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
