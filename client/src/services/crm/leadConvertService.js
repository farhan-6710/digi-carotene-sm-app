import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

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
