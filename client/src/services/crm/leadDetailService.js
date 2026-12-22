import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

// Get one lead for its own page. Null when it does not exist or the user may not see it
export async function fetchLeadById(leadId) {
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .select(DB.LEADS.SELECT)
    .eq("id", leadId)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

// Get when a lead entered each stage, newest first
export async function fetchLeadStageHistory(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_STAGE_HISTORY.TABLE)
    .select(DB.LEAD_STAGE_HISTORY.SELECT)
    .eq("lead_id", leadId)
    .order("changed_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}
