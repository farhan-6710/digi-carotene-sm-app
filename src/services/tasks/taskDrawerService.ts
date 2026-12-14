import type { TaskActivity, TaskActivityRow, TaskRef } from "@/features/tasks-management/types/taskDrawer";
import { mapTaskActivityRow } from "@/features/tasks-management/utils/taskActivityUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** The id behind a key such as `DC-12`; `null` if missing or not visible to this person. */
export async function fetchTaskRef(key: string): Promise<TaskRef | null> {
  const { data, error } = await supabase.from(DB.TASKS.TABLE).select("id, parent_id").eq("key", key).maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchTaskActivity(taskId: string): Promise<TaskActivity[]> {
  const { data, error } = await supabase
    .from(DB.TASK_ACTIVITY.TABLE)
    .select(DB.TASK_ACTIVITY.SELECT)
    .eq("task_id", taskId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as TaskActivityRow[]).map(mapTaskActivityRow);
}
