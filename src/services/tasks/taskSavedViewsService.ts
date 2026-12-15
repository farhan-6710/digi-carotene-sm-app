import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type { TaskSavedView } from "@/features/tasks-management/types/taskViews";

/** Own views and the ones teammates shared (row-level security does the filtering). */
export async function fetchTaskSavedViews(): Promise<TaskSavedView[]> {
  const { data, error } = await supabase
    .from(DB.TASK_SAVED_VIEWS.TABLE)
    .select(DB.TASK_SAVED_VIEWS.SELECT)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as TaskSavedView[];
}

export async function createTaskSavedView(
  teamMemberId: string,
  view: { name: string; query: string; shared: boolean },
): Promise<void> {
  const { error } = await supabase
    .from(DB.TASK_SAVED_VIEWS.TABLE)
    .insert({ team_member_id: teamMemberId, name: view.name.trim(), query: view.query, shared: view.shared });
  if (error) throw new Error(error.message);
}

export async function deleteTaskSavedView(id: string): Promise<void> {
  const { error } = await supabase.from(DB.TASK_SAVED_VIEWS.TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message);
}
