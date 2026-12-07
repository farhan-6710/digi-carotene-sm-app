import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type { CrmSavedView, CrmUserPreferences } from "@/features/crm/types/settingsTypes";

/** Per-user saved lead views and list preferences. */
export async function fetchSavedViews(): Promise<CrmSavedView[]> {
  const { data, error } = await supabase
    .from(DB.CRM_SAVED_VIEWS.TABLE)
    .select(DB.CRM_SAVED_VIEWS.SELECT)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CrmSavedView[];
}

export async function createSavedView(
  teamMemberId: string,
  name: string,
  query: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.CRM_SAVED_VIEWS.TABLE)
    .insert({ team_member_id: teamMemberId, name: name.trim(), query });
  if (error) throw new Error(error.message ?? "Failed to save view.");
}

export async function deleteSavedView(id: string): Promise<void> {
  const { error } = await supabase.from(DB.CRM_SAVED_VIEWS.TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message ?? "Failed to delete view.");
}

export async function fetchCrmUserPreferences(): Promise<CrmUserPreferences | null> {
  const { data, error } = await supabase
    .from(DB.CRM_USER_PREFERENCES.TABLE)
    .select(DB.CRM_USER_PREFERENCES.SELECT)
    .maybeSingle();
  if (error) throw error;
  return (data as CrmUserPreferences | null) ?? null;
}

export async function saveCrmUserPreferences(
  teamMemberId: string,
  patch: Partial<CrmUserPreferences>,
): Promise<void> {
  const { error } = await supabase
    .from(DB.CRM_USER_PREFERENCES.TABLE)
    .upsert({ team_member_id: teamMemberId, ...patch }, { onConflict: "team_member_id" });
  if (error) throw new Error(error.message ?? "Failed to save preferences.");
}
