import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Own views and the ones teammates shared (row-level security does the filtering). */
export async function fetchTaskSavedViews() {
  const { data, error } = await supabase
    .from(DB.TASK_SAVED_VIEWS.TABLE)
    .select(DB.TASK_SAVED_VIEWS.SELECT)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createTaskSavedView(teamMemberId, view) {
  const { error } = await supabase
    .from(DB.TASK_SAVED_VIEWS.TABLE)
    .insert({ team_member_id: teamMemberId, name: view.name.trim(), query: view.query, shared: view.shared });
  if (error) throw new Error(error.message);
}

export async function deleteTaskSavedView(id) {
  const { error } = await supabase.from(DB.TASK_SAVED_VIEWS.TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message);
}
