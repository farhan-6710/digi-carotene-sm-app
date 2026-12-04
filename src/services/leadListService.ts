import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type { Lead, LeadStageHistoryEntry } from "@/features/crm/types/types";

/** Keeps `.in()` URLs short. */
const ID_CHUNK = 200;

export type LeadStageDateRow = Pick<LeadStageHistoryEntry, "lead_id" | "to_stage" | "changed_at">;

/** Won leads (newest win first) for the Won page. RLS limits Sales Executives to their own. */
export async function fetchWonLeads(): Promise<Lead[]> {
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .select(DB.LEADS.SELECT)
    .eq("stage", "won")
    .is("deleted_at", null)
    .order("stage_changed_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Lead[];
}

/** Stage history rows for many leads (export "Entered <stage>" dates). */
export async function fetchStageDatesForLeads(leadIds: string[]): Promise<LeadStageDateRow[]> {
  const rows: LeadStageDateRow[] = [];
  for (let i = 0; i < leadIds.length; i += ID_CHUNK) {
    const { data, error } = await supabase
      .from(DB.LEAD_STAGE_HISTORY.TABLE)
      .select("lead_id, to_stage, changed_at")
      .in("lead_id", leadIds.slice(i, i + ID_CHUNK));
    if (error) throw error;
    rows.push(...((data ?? []) as LeadStageDateRow[]));
  }
  return rows;
}

/** Bulk "move to Proposal Sent+" needs a value first; only fills leads that have none. */
export async function setMissingExpectedValue(leadIds: string[], value: number): Promise<void> {
  const { error } = await supabase
    .from(DB.LEADS.TABLE)
    .update({ expected_value_monthly: value })
    .in("id", leadIds)
    .is("expected_value_monthly", null);
  if (error) throw new Error(error.message ?? "Failed to set expected value.");
}
