import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Per-user saved lead views. */
export async function fetchSavedViews() {
  const { data, error } = await supabase
    .from(DB.CRM_SAVED_VIEWS.TABLE)
    .select(DB.CRM_SAVED_VIEWS.SELECT)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createSavedView(teamMemberId, name, query) {
  const { error } = await supabase
    .from(DB.CRM_SAVED_VIEWS.TABLE)
    .insert({ team_member_id: teamMemberId, name: name.trim(), query });
  if (error) throw new Error(error.message ?? "Failed to save view.");
}

export async function deleteSavedView(id) {
  const { error } = await supabase.from(DB.CRM_SAVED_VIEWS.TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message ?? "Failed to delete view.");
}
