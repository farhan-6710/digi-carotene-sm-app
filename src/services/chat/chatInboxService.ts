import { CHAT_CONFIG } from "@/features/chat/constants/chatConfig";
import type { ChatInboxActor, ChatInboxSnapshot, ChatMessageRow, ChatThreadKind } from "@/features/chat/types/types";
import { toLatestThreads, toMentionItems } from "@/features/chat/utils/chatInboxUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Where each kind of chat message lives and how its thread is joined. */
const SOURCES: Record<ChatThreadKind, { table: string; threadColumn: string; join: string; joinKey: string; titleField: string }> = {
  task: { table: DB.TASK_COMMENTS.TABLE, threadColumn: "task_id", join: "tasks!inner(id, title)", joinKey: "tasks", titleField: "title" },
  project: {
    table: DB.PROJECT_MESSAGES.TABLE,
    threadColumn: "sm_project_id",
    join: "sm_projects!inner(id, project_name)",
    joinKey: "sm_projects",
    titleField: "project_name",
  },
};

type RawRow = Record<string, unknown>;

function toMessageRow(kind: ChatThreadKind, row: RawRow): ChatMessageRow {
  const source = SOURCES[kind];
  const joined = row[source.joinKey] as RawRow | RawRow[] | null;
  const thread = Array.isArray(joined) ? joined[0] : joined;
  return {
    id: row.id as string | undefined,
    body: (row.body as string | null) ?? null,
    created_at: row.created_at as string,
    threadId: row[source.threadColumn] as string,
    threadTitle: (thread?.[source.titleField] as string | undefined) ?? null,
  };
}

/** Latest messages of one kind, filtered by author (`eq`) or mention (`contains`). */
async function fetchMessages(
  kind: ChatThreadKind,
  filter: { type: "eq" | "contains"; column: string; value: string },
  withId: boolean,
): Promise<ChatMessageRow[]> {
  const source = SOURCES[kind];
  const columns = `${withId ? "id, " : ""}${source.threadColumn}, body, created_at, ${source.join}`;
  let query = supabase.from(source.table).select(columns);
  if (kind === "task") query = query.is("deleted_at", null);
  query = filter.type === "eq" ? query.eq(filter.column, filter.value) : query.contains(filter.column, [filter.value]);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(CHAT_CONFIG.inboxPageSize);
  if (error) throw error;
  return ((data ?? []) as unknown as RawRow[]).map((row) => toMessageRow(kind, row));
}

/** Threads the actor wrote in, and messages that mention them, for the chat window. */
export async function fetchChatInbox(actor: ChatInboxActor): Promise<ChatInboxSnapshot> {
  const teamMemberId = actor.teamMemberId?.trim() || null;
  const clientId = actor.clientId?.trim() || null;
  const isClientPortal = Boolean(actor.isClientPortal);
  if (!teamMemberId && !clientId) return { projectThreads: [], taskThreads: [], mentions: [] };

  const actorId = (teamMemberId ?? clientId) as string;
  const authored = { type: "eq" as const, column: teamMemberId ? "author_team_member_id" : "author_client_id", value: actorId };
  const mentioned = {
    type: "contains" as const,
    column: teamMemberId ? "mentioned_team_member_ids" : "mentioned_client_ids",
    value: actorId,
  };

  const [taskAuthored, projectAuthored, taskMentions, projectMentions] = await Promise.all([
    fetchMessages("task", authored, false),
    fetchMessages("project", authored, false),
    fetchMessages("task", mentioned, true),
    fetchMessages("project", mentioned, true),
  ]);

  return {
    taskThreads: toLatestThreads("task", taskAuthored, isClientPortal),
    projectThreads: toLatestThreads("project", projectAuthored, isClientPortal),
    mentions: [
      ...toMentionItems("task", taskMentions, isClientPortal),
      ...toMentionItems("project", projectMentions, isClientPortal),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}
