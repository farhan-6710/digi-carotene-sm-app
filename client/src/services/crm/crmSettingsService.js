import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

export async function fetchPicklists() {
  const { data, error } = await supabase
    .from(DB.CRM_PICKLISTS.TABLE)
    .select(DB.CRM_PICKLISTS.SELECT)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createPicklistItem(type, key, label, sortOrder, category) {
  const { error } = await supabase
    .from(DB.CRM_PICKLISTS.TABLE)
    .insert({ type, key, label: label.trim(), sort_order: sortOrder, category });
  if (error) {
    throw new Error(error.code === "23505" ? "That value already exists." : error.message);
  }
}

export async function updatePicklistItem(id, patch) {
  const { error } = await supabase.from(DB.CRM_PICKLISTS.TABLE).update(patch).eq("id", id);
  if (error) throw new Error(error.message ?? "Failed to update value.");
}

export async function fetchCrmSettings() {
  const { data, error } = await supabase
    .from(DB.CRM_SETTINGS.TABLE)
    .select(DB.CRM_SETTINGS.SELECT)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function updateCrmSettings(patch) {
  const { error } = await supabase.from(DB.CRM_SETTINGS.TABLE).update(patch).eq("id", true);
  if (error) throw new Error(error.message ?? "Failed to save CRM settings.");
}

export async function fetchAssignmentRules() {
  const { data, error } = await supabase
    .from(DB.ASSIGNMENT_RULES.TABLE)
    .select(DB.ASSIGNMENT_RULES.SELECT)
    .order("priority", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function saveAssignmentRule(rule) {
  const { id, ...columns } = rule;
  const { error } = id
    ? await supabase.from(DB.ASSIGNMENT_RULES.TABLE).update(columns).eq("id", id)
    : await supabase.from(DB.ASSIGNMENT_RULES.TABLE).insert(columns);
  if (error) throw new Error(error.message ?? "Failed to save rule.");
}

export async function deleteAssignmentRule(id) {
  const { error } = await supabase.from(DB.ASSIGNMENT_RULES.TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message ?? "Failed to delete rule.");
}
