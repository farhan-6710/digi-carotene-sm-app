import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Per-user saved lead views and list preferences. */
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

export async function fetchCrmUserPreferences() {
  const { data, error } = await supabase
    .from(DB.CRM_USER_PREFERENCES.TABLE)
    .select(DB.CRM_USER_PREFERENCES.SELECT)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function saveCrmUserPreferences(teamMemberId, patch) {
  const { error } = await supabase
    .from(DB.CRM_USER_PREFERENCES.TABLE)
    .upsert({ team_member_id: teamMemberId, ...patch }, { onConflict: "team_member_id" });
  if (error) throw new Error(error.message ?? "Failed to save preferences.");
}
