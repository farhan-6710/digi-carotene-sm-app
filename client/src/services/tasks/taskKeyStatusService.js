import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Key, title and live status for task keys (one query). Unknown or deleted keys are missing. */
export async function fetchTasksByKeys(keys) {
  if (keys.length === 0) return {};
  const { data, error } = await supabase
    .from(DB.TASKS.TABLE)
    .select(DB.TASK_SEARCH.TASK)
    .in("key", keys)
    .is("deleted_at", null);

  if (error) throw error;
  return Object.fromEntries((data ?? []).map((task) => [task.key, task]));
}
