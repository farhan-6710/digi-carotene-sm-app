import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { sharedActivityColumns } from "@/services/crm/leadActivityColumns";

export async function fetchAllLeadCalls() {
  const { data, error } = await supabase
    .from(DB.LEAD_CALLS.TABLE)
    .select(DB.LEAD_CALLS.SELECT)
    .order("start_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchLeadCalls(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_CALLS.TABLE)
    .select(DB.LEAD_CALLS.SELECT)
    .eq("lead_id", leadId)
    .order("start_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createLeadCall(leadId, input) {
  const title = input.title.trim();
  if (!title) throw new Error("Call title is required.");
  if (input.durationMinutes <= 0) {
    throw new Error("Call duration must be greater than zero.");
  }

  const { data, error } = await supabase
    .from(DB.LEAD_CALLS.TABLE)
    .insert({
      lead_id: leadId,
      title,
      description: input.description?.trim() || null,
      status: input.status,
      start_date: input.startDate,
      start_time: input.startTime,
      duration_minutes: input.durationMinutes,
      owner_id: input.ownerId ?? null,
      reminder_minutes: input.reminderMinutes ?? null,
      outcome: input.outcome ?? null,
    })
    .select(DB.LEAD_CALLS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to create call.");
  return data;
}

export async function updateLeadCall(callId, input) {
  const cols = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) throw new Error("Call title is required.");
    cols.title = title;
  }
  if (input.description !== undefined) {
    cols.description = input.description?.trim() || null;
  }
  if (input.status !== undefined) cols.status = input.status;
  if (input.startDate !== undefined) cols.start_date = input.startDate;
  if (input.startTime !== undefined) cols.start_time = input.startTime;
  if (input.durationMinutes !== undefined) {
    if (input.durationMinutes <= 0) {
      throw new Error("Call duration must be greater than zero.");
    }
    cols.duration_minutes = input.durationMinutes;
  }
  Object.assign(cols, sharedActivityColumns(input));

  const { data, error } = await supabase
    .from(DB.LEAD_CALLS.TABLE)
    .update(cols)
    .eq("id", callId)
    .select(DB.LEAD_CALLS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update call.");
  return data;
}

export async function deleteLeadCall(callId) {
  const { error } = await supabase
    .from(DB.LEAD_CALLS.TABLE)
    .delete()
    .eq("id", callId);

  if (error) throw new Error(error.message ?? "Failed to delete call.");
}
