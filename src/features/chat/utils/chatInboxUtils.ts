import type {
  ChatInboxThread,
  ChatMentionItem,
  ChatMessageRow,
  ChatThreadKind,
} from "@/features/chat/types/types";
import { buildClientProjectDetailPath } from "@/features/client-portal/constants/routes";
import { buildClientTaskDetailPath } from "@/features/client-portal/constants/taskRoutes";
import { buildProjectDetailPath } from "@/features/sm-projects/constants/routes";
import { buildTaskDetailPath } from "@/features/tasks-management/constants/routes";

const FALLBACK_TITLE: Record<ChatThreadKind, string> = { task: "Task", project: "Project" };

/** Link to the task or project chat in the portal the reader is using. */
export function chatThreadHref(kind: ChatThreadKind, id: string, isClientPortal: boolean): string {
  if (kind === "task") return isClientPortal ? buildClientTaskDetailPath(id) : buildTaskDetailPath(id);
  return isClientPortal ? buildClientProjectDetailPath(id) : buildProjectDetailPath(id);
}

/** One thread per task / project (its latest message), newest first. */
export function toLatestThreads(kind: ChatThreadKind, rows: ChatMessageRow[], isClientPortal: boolean): ChatInboxThread[] {
  const byId = new Map<string, ChatInboxThread>();
  for (const row of rows) {
    const existing = byId.get(row.threadId);
    if (existing && existing.updatedAt >= row.created_at) continue;
    byId.set(row.threadId, {
      id: row.threadId,
      kind,
      title: row.threadTitle ?? FALLBACK_TITLE[kind],
      preview: row.body ?? "",
      updatedAt: row.created_at,
      href: chatThreadHref(kind, row.threadId, isClientPortal),
    });
  }
  return [...byId.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function toMentionItems(kind: ChatThreadKind, rows: ChatMessageRow[], isClientPortal: boolean): ChatMentionItem[] {
  return rows.map((row) => ({
    id: row.id ?? "",
    kind,
    title: row.threadTitle ?? FALLBACK_TITLE[kind],
    body: row.body ?? "",
    createdAt: row.created_at,
    href: chatThreadHref(kind, row.threadId, isClientPortal),
  }));
}
