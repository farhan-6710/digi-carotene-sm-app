export type ChatThreadKind = "task" | "project";

export type ChatInboxThread = {
  id: string;
  kind: ChatThreadKind;
  title: string;
  preview: string;
  updatedAt: string;
  href: string;
};

export type ChatMentionItem = {
  id: string;
  kind: ChatThreadKind;
  title: string;
  body: string;
  createdAt: string;
  href: string;
};

export type ChatInboxSnapshot = {
  projectThreads: ChatInboxThread[];
  taskThreads: ChatInboxThread[];
  mentions: ChatMentionItem[];
};

/** One row in the chat window list. */
export type ChatListItem = {
  id: string;
  title: string;
  preview: string;
  href: string;
  meta: string;
};

export type ChatDismissedSets = {
  projects: Set<string>;
  tasks: Set<string>;
  mentions: Set<string>;
};

/** Who is reading the chat inbox. */
export type ChatInboxActor = {
  teamMemberId?: string | null;
  clientId?: string | null;
  isClientPortal?: boolean;
};

/** A task_messages or project_messages row with its joined task / project. */
export type ChatMessageRow = {
  id?: string;
  body: string | null;
  created_at: string;
  /** task_id or sm_project_id. */
  threadId: string;
  /** Task title or project name from the join. */
  threadTitle: string | null;
};
