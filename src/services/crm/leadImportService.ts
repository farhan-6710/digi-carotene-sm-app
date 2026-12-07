import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type { LeadImportColumns } from "@/features/crm/types/leadImportTypes";

/**
 * One insert for a chunk of imported rows. `owner_id` is left out so the DB
 * assignment rules (migration 107) pick the owner. Throws if any row fails.
 */
export async function insertImportedLeads(rows: LeadImportColumns[]): Promise<void> {
  const { error } = await supabase.from(DB.LEADS.TABLE).insert(rows);
  if (error) throw new Error(error.message ?? "Failed to import leads.");
}

/** "Update existing" duplicate mode: fills the matched lead with values from the file. */
export async function updateImportedLead(
  leadId: string,
  patch: Partial<LeadImportColumns>,
): Promise<void> {
  const { error } = await supabase.from(DB.LEADS.TABLE).update(patch).eq("id", leadId);
  if (error) throw new Error(error.message ?? "Failed to update lead.");
}
