import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** One transaction in Postgres (RLS still applies). Returns how many leads changed. */
export async function bulkUpdateLeads(ids, action, value = null, lostReason = null) {
  const { data, error } = await supabase.rpc(DB.CRM_RPC.BULK_UPDATE, {
    p_ids: ids,
    p_action: action,
    p_value: value,
    p_lost_reason: lostReason,
  });
  if (error) throw new Error(error.message ?? "Bulk update failed.");
  return Number(data ?? 0);
}

export async function findLeadDuplicates(phoneE164, email, excludeLeadId = null) {
  if (!phoneE164 && !email?.trim()) return [];
  const { data, error } = await supabase.rpc(DB.CRM_RPC.FIND_DUPLICATES, {
    p_phone_e164: phoneE164,
    p_email: email?.trim() || null,
    p_exclude_lead_id: excludeLeadId,
  });
  if (error) throw error;
  return data ?? [];
}

/** `fields` holds the values chosen for the surviving lead. */
export async function mergeLeads(survivorId, otherId, fields) {
  const { error } = await supabase.rpc(DB.CRM_RPC.MERGE, {
    p_survivor_id: survivorId,
    p_other_id: otherId,
    p_fields: fields,
  });
  if (error) throw new Error(error.message ?? "Merge failed.");
}

/** Returns the new (or linked) client id. */
export async function convertLeadToClient(input) {
  const { data, error } = await supabase.rpc(DB.CRM_RPC.CONVERT, {
    p_lead_id: input.leadId,
    p_client: input.client,
    p_project: input.project,
    p_existing_client_id: input.existingClientId,
  });
  if (error) throw new Error(error.message ?? "Conversion failed.");
  return String(data);
}

/** Import / export audit rows (bulk actions are logged by the RPC). */
export async function logLeadAudit(entityType, actorId, field, newValue) {
  const { error } = await supabase.from(DB.AUDIT_LOG.TABLE).insert({
    entity_type: entityType,
    field,
    new_value: newValue,
    actor_id: actorId,
  });
  if (error) throw new Error(error.message ?? "Failed to write audit log.");
}

/** Clients whose name matches (convert duplicate guard; phone/email come from findLeadDuplicates). */
export async function findClientsByName(name) {
  const search = name.trim();
  if (!search) return [];
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .select("id, client_name")
    .ilike("client_name", search)
    .limit(5);
  if (error) throw error;
  return data ?? [];
}
