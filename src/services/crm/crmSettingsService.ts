import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type {
  AssignmentRule,
  CrmPicklistItem,
  CrmPicklistType,
  CrmSavedView,
  CrmSettings,
  CrmUserPreferences,
} from "@/features/crm/types/types";

export async function fetchPicklists(): Promise<CrmPicklistItem[]> {
  const { data, error } = await supabase
    .from(DB.CRM_PICKLISTS.TABLE)
    .select(DB.CRM_PICKLISTS.SELECT)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CrmPicklistItem[];
}

export async function createPicklistItem(
  type: CrmPicklistType,
  key: string,
  label: string,
  sortOrder: number,
): Promise<void> {
  const { error } = await supabase
    .from(DB.CRM_PICKLISTS.TABLE)
    .insert({ type, key, label: label.trim(), sort_order: sortOrder });
  if (error) {
    throw new Error(error.code === "23505" ? "That value already exists." : error.message);
  }
}

export async function updatePicklistItem(
  id: string,
  patch: Partial<Pick<CrmPicklistItem, "label" | "sort_order" | "active">>,
): Promise<void> {
  const { error } = await supabase.from(DB.CRM_PICKLISTS.TABLE).update(patch).eq("id", id);
  if (error) throw new Error(error.message ?? "Failed to update value.");
}

export async function fetchCrmSettings(): Promise<CrmSettings | null> {
  const { data, error } = await supabase
    .from(DB.CRM_SETTINGS.TABLE)
    .select(DB.CRM_SETTINGS.SELECT)
    .maybeSingle();
  if (error) throw error;
  return (data as CrmSettings | null) ?? null;
}

export async function updateCrmSettings(patch: Partial<CrmSettings>): Promise<void> {
  const { error } = await supabase.from(DB.CRM_SETTINGS.TABLE).update(patch).eq("id", true);
  if (error) throw new Error(error.message ?? "Failed to save CRM settings.");
}

export async function fetchAssignmentRules(): Promise<AssignmentRule[]> {
  const { data, error } = await supabase
    .from(DB.ASSIGNMENT_RULES.TABLE)
    .select(DB.ASSIGNMENT_RULES.SELECT)
    .order("priority", { ascending: true });
  if (error) throw error;
  return (data ?? []) as AssignmentRule[];
}

export async function saveAssignmentRule(
  rule: Omit<AssignmentRule, "id"> & { id?: string },
): Promise<void> {
  const { id, ...columns } = rule;
  const { error } = id
    ? await supabase.from(DB.ASSIGNMENT_RULES.TABLE).update(columns).eq("id", id)
    : await supabase.from(DB.ASSIGNMENT_RULES.TABLE).insert(columns);
  if (error) throw new Error(error.message ?? "Failed to save rule.");
}

export async function deleteAssignmentRule(id: string): Promise<void> {
  const { error } = await supabase.from(DB.ASSIGNMENT_RULES.TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message ?? "Failed to delete rule.");
}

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
