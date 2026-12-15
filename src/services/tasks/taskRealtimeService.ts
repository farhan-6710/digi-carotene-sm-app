import type { TaskRealtimeOptions, TaskRealtimeTable } from "@/features/tasks-management/types/taskRealtime";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

let channelCounter = 0;

/**
 * Listens for changes of one task (its row and comments) or of all tasks.
 * Returns the unsubscribe function. Realtime only adds speed: if it cannot connect, nothing breaks.
 */
export function subscribeTaskRealtime({ taskId, onChange }: TaskRealtimeOptions): () => void {
  channelCounter += 1;
  const channel = supabase.channel(`tasks-${taskId ?? "all"}-${channelCounter}`);
  const listen = (table: TaskRealtimeTable, filter?: string) =>
    channel.on("postgres_changes", { event: "*", schema: "public", table, filter }, () => onChange(table));

  try {
    listen(DB.TASKS.TABLE as TaskRealtimeTable, taskId ? `id=eq.${taskId}` : undefined);
    listen(DB.TASK_COMMENTS.TABLE as TaskRealtimeTable, taskId ? `task_id=eq.${taskId}` : undefined);
    channel.subscribe();
  } catch {
    // Quiet fallback: the screen still works with Refresh and reload-after-action.
  }
  return () => void supabase.removeChannel(channel);
}
