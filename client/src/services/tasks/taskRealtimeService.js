import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

let channelCounter = 0;

/**
 * Listens for changes of one task (its row and comments) or of all tasks.
 * Returns the unsubscribe function. Realtime only adds speed: if it cannot connect, nothing breaks.
 */
export function subscribeTaskRealtime({ taskId, onChange }) {
  channelCounter += 1;
  const channel = supabase.channel(`tasks-${taskId ?? "all"}-${channelCounter}`);
  const listen = (table, filter) =>
    channel.on("postgres_changes", { event: "*", schema: "public", table, filter }, () => onChange(table));

  try {
    listen(DB.TASKS.TABLE, taskId ? `id=eq.${taskId}` : undefined);
    listen(DB.TASK_COMMENTS.TABLE, taskId ? `task_id=eq.${taskId}` : undefined);
    channel.subscribe();
  } catch {
    // Quiet fallback: the screen still works with Refresh and reload-after-action.
  }
  return () => void supabase.removeChannel(channel);
}
