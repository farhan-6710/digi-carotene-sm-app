import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

type UnreadRow = { task_id: string; unread: number };

async function fetchUnreadForTasks(taskIds: string[]): Promise<Map<string, number>> {
  const { data, error } = await supabase.rpc(DB.TASK_COMMENT_READS.UNREAD_RPC, { p_task_ids: taskIds });
  if (error) throw new Error(error.message);
  return new Map(((data ?? []) as UnreadRow[]).map((row) => [row.task_id, Number(row.unread)]));
}

let pendingIds = new Set<string>();
let pendingBatch: Promise<Map<string, number>> | null = null;

/** Unread comments of one task. Calls made in the same moment (every visible row asks) share one query. */
export function fetchUnreadBatched(taskId: string): Promise<number> {
  pendingIds.add(taskId);
  pendingBatch ??= new Promise((resolve) => setTimeout(resolve, 0)).then(() => {
    const ids = [...pendingIds];
    pendingIds = new Set();
    pendingBatch = null;
    return fetchUnreadForTasks(ids);
  });
  return pendingBatch.then((byTask) => byTask.get(taskId) ?? 0);
}

/** When this member last read the task's comments; null when never. */
export async function fetchLastReadAt(taskId: string, teamMemberId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from(DB.TASK_COMMENT_READS.TABLE)
    .select("last_read_at")
    .eq("task_id", taskId)
    .eq("team_member_id", teamMemberId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data?.last_read_at as string | undefined) ?? null;
}

export async function markCommentsRead(taskId: string, teamMemberId: string): Promise<void> {
  const { error } = await supabase
    .from(DB.TASK_COMMENT_READS.TABLE)
    .upsert({ task_id: taskId, team_member_id: teamMemberId, last_read_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
