import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Audit rows for one lead or client, newest first (RLS limits who can read). */
export async function fetchEntityAuditLog(entityType, entityId) {
  const { data, error } = await supabase
    .from(DB.AUDIT_LOG.TABLE)
    .select(DB.AUDIT_LOG.SELECT)
    .eq("entity_type", entityType)
    .eq("entity_id", entityId)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) throw error;
  return data ?? [];
}
