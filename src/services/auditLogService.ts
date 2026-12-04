import type { AuditLogEntry } from "@/features/crm/types/types";
import type { AuditLogFilters, AuditLogPage } from "@/features/settings/types/types";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Audit rows for one lead or client, newest first (RLS limits who can read). */
export async function fetchEntityAuditLog(
  entityType: "lead" | "client",
  entityId: string,
): Promise<AuditLogEntry[]> {
  const { data, error } = await supabase
    .from(DB.AUDIT_LOG.TABLE)
    .select(DB.AUDIT_LOG.SELECT)
    .eq("entity_type", entityType)
    .eq("entity_id", entityId)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) throw error;
  return (data ?? []) as unknown as AuditLogEntry[];
}

const IST_OFFSET = "+05:30";

/** One page of the global audit log, newest first. Dates are IST calendar days (yyyy-mm-dd). */
export async function fetchAuditLogPage(
  filters: AuditLogFilters,
  page: number,
  pageSize: number,
): Promise<AuditLogPage> {
  const from = page * pageSize;
  let query = supabase
    .from(DB.AUDIT_LOG.TABLE)
    .select(DB.AUDIT_LOG.SELECT, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (filters.actorId) query = query.eq("actor_id", filters.actorId);
  if (filters.entityType) query = query.eq("entity_type", filters.entityType);
  if (filters.field) query = query.eq("field", filters.field);
  if (filters.from) query = query.gte("created_at", `${filters.from}T00:00:00${IST_OFFSET}`);
  if (filters.to) query = query.lte("created_at", `${filters.to}T23:59:59.999${IST_OFFSET}`);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: (data ?? []) as unknown as AuditLogEntry[], total: count ?? 0 };
}

/** Names for the lead/client ids on an audit page (missing = purged or not visible). */
export async function fetchAuditEntityNames(
  leadIds: string[],
  clientIds: string[],
): Promise<Map<string, string>> {
  const [leads, clients] = await Promise.all([
    leadIds.length
      ? supabase.from(DB.LEADS.TABLE).select("id, name").in("id", leadIds)
      : Promise.resolve({ data: [], error: null }),
    clientIds.length
      ? supabase.from(DB.CLIENTS.TABLE).select("id, client_name").in("id", clientIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (leads.error) throw leads.error;
  if (clients.error) throw clients.error;

  const names = new Map<string, string>();
  for (const row of leads.data ?? []) names.set(row.id, row.name);
  for (const row of clients.data ?? []) names.set(row.id, row.client_name);
  return names;
}
