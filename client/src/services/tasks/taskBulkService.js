import { supabase } from "@/services/supabaseClient";

/** Changes many tasks at once. The database checks each task as it would a single edit and answers per task. */
export async function runTaskBulk(taskIds, action, payload) {
  const { data, error } = await supabase.rpc("task_bulk", {
    p_task_ids: taskIds,
    p_action: action,
    p_payload: payload,
  });
  if (error) throw new Error(error.message);
  return data ?? [];
}
