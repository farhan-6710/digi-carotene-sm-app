import type { TaskChatProps } from "@/features/tasks-management/types/taskChat";

/** Anyone who can be @mentioned in a chat thread. */
type ChatThreadParticipant = {
  id: string;
  member_name: string;
  kind: "team" | "client";
};

type ChatMessageAuthor = {
  authorTeamMemberId: string | null;
  authorClientId: string | null;
};

/** The three data calls a chat thread needs (task chat and project chat differ only here). */
export type ChatThreadApi = {
  create: (body: string, mentions: ExtractedChatMentions, author: ChatMessageAuthor, parentCommentId?: string | null) => Promise<unknown>;
  /** True when messages can be replied to (task comments). */
  supportsReplies?: boolean;
  update: (messageId: string, body: string, mentions: ExtractedChatMentions) => Promise<unknown>;
  remove: (messageId: string) => Promise<void>;
};

export type UseChatThreadOptions = {
  api: ChatThreadApi;
  chatParticipants: ChatThreadParticipant[];
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

type ChatMentionKind = "team" | "client";

export type ChatMentionTarget = {
  id: string;
  name: string;
  kind: ChatMentionKind;
};

export type ExtractedChatMentions = {
  mentionedTeamMemberIds: string[];
  mentionedClientIds: string[];
};

export type UseProjectChatOptions = Omit<UseChatThreadOptions, "api"> & {
  smProjectId: string;
};

/** The TaskChat props a chat thread fills in. */
export type ChatThreadProps = Pick<
  TaskChatProps,
  | "draft"
  | "onDraftChange"
  | "onSend"
  | "isSending"
  | "editingMessageId"
  | "onReplyMessage"
  | "replyingTo"
  | "onCancelReply"
  | "onEditMessage"
  | "onCancelEdit"
  | "onDeleteMessage"
  | "deleteConfirmOpen"
  | "onDeleteConfirmOpenChange"
  | "onConfirmDelete"
  | "isDeleting"
  | "pendingFiles"
  | "onPickFiles"
  | "onRemoveFile"
>;
