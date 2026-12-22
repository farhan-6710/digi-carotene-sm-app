import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Keeps `.in()` URLs short. */
const ID_CHUNK = 200;

/** Stage history rows for many leads (export "Entered <stage>" dates). */
export async function fetchStageDatesForLeads(leadIds) {
  const rows = [];
  for (let i = 0; i < leadIds.length; i += ID_CHUNK) {
    const { data, error } = await supabase
      .from(DB.LEAD_STAGE_HISTORY.TABLE)
      .select("lead_id, to_stage, changed_at")
      .in("lead_id", leadIds.slice(i, i + ID_CHUNK));
    if (error) throw error;
    rows.push(...(data ?? []));
  }
  return rows;
}

/** Bulk "move to Proposal Sent+" needs a value first; only fills leads that have none. */
export async function setMissingExpectedValue(leadIds, value, dealType) {
  const { error } = await supabase
    .from(DB.LEADS.TABLE)
    .update({ expected_value_monthly: value, deal_type: dealType })
    .in("id", leadIds)
    .is("expected_value_monthly", null);
  if (error) throw new Error(error.message ?? "Failed to set expected value.");
}
