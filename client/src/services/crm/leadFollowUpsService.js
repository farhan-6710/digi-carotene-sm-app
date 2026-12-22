import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

export async function fetchLeadFollowUps(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .select(DB.LEAD_FOLLOW_UPS.SELECT)
    .eq("lead_id", leadId)
    .order("follow_up_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

async function createLeadFollowUp(leadId, input) {
  if (!input.followUpDate) throw new Error("Follow-up date is required.");

  const { data, error } = await supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .insert({
      lead_id: leadId,
      follow_up_date: input.followUpDate,
      follow_up_time: input.followUpTime ?? "",
      status: input.status,
      note: input.note?.trim() || null,
      outcome: input.outcome ?? null,
    })
    .select(DB.LEAD_FOLLOW_UPS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to create follow-up.");
  return data;
}

export async function updateLeadFollowUp(followUpId, input) {
  const cols = {};
  if (input.followUpDate !== undefined) {
    if (!input.followUpDate) throw new Error("Follow-up date is required.");
    cols.follow_up_date = input.followUpDate;
  }
  if (input.followUpTime !== undefined) {
    cols.follow_up_time = input.followUpTime ?? "";
  }
  if (input.status !== undefined) cols.status = input.status;
  if (input.note !== undefined) cols.note = input.note?.trim() || null;
  if (input.outcome !== undefined) cols.outcome = input.outcome;

  const { data, error } = await supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .update(cols)
    .eq("id", followUpId)
    .select(DB.LEAD_FOLLOW_UPS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update follow-up.");
  return data;
}

export async function deleteLeadFollowUp(followUpId) {
  const { error } = await supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .delete()
    .eq("id", followUpId);

  if (error) throw new Error(error.message ?? "Failed to delete follow-up.");
}

/** Moves the earliest pending follow-up to the given IST date/time, or creates one (E4-S1). Omit `note` to keep the saved one. */
export async function setNextFollowUp(leadId, followUpDate, followUpTime, note) {
  const { data, error } = await supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .select("id")
    .eq("lead_id", leadId)
    .eq("status", "pending")
    .order("due_at", { ascending: true })
    .limit(1);
  if (error) throw error;

  const pendingId = data?.[0]?.id;
  if (pendingId) {
    await updateLeadFollowUp(pendingId, { followUpDate, followUpTime, note });
  } else {
    await createLeadFollowUp(leadId, { followUpDate, followUpTime, note, status: "pending" });
  }
}
