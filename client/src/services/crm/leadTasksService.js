import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { sharedActivityColumns } from "@/services/crm/leadActivityColumns";

export async function fetchAllLeadTasks() {
  const { data, error } = await supabase
    .from(DB.LEAD_TASKS.TABLE)
    .select(DB.LEAD_TASKS.SELECT)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function fetchLeadTasks(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_TASKS.TABLE)
    .select(DB.LEAD_TASKS.SELECT)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createLeadTask(leadId, input) {
  const title = input.title.trim();
  if (!title) throw new Error("Task title is required.");

  const { data, error } = await supabase
    .from(DB.LEAD_TASKS.TABLE)
    .insert({
      lead_id: leadId,
      title,
      description: input.description?.trim() || null,
      priority: input.priority,
      status: input.status,
      eta_date: input.etaDate,
      eta_time: input.etaTime,
      owner_id: input.ownerId ?? null,
      reminder_minutes: input.reminderMinutes ?? null,
      outcome: input.outcome ?? null,
    })
    .select(DB.LEAD_TASKS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to create task.");
  return data;
}

export async function updateLeadTask(taskId, input) {
  const cols = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) throw new Error("Task title is required.");
    cols.title = title;
  }
  if (input.description !== undefined) {
    cols.description = input.description?.trim() || null;
  }
  if (input.priority !== undefined) cols.priority = input.priority;
  if (input.status !== undefined) cols.status = input.status;
  if (input.etaDate !== undefined) cols.eta_date = input.etaDate;
  if (input.etaTime !== undefined) cols.eta_time = input.etaTime;
  Object.assign(cols, sharedActivityColumns(input));

  const { data, error } = await supabase
    .from(DB.LEAD_TASKS.TABLE)
    .update(cols)
    .eq("id", taskId)
    .select(DB.LEAD_TASKS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update task.");
  return data;
}

export async function deleteLeadTask(taskId) {
  const { error } = await supabase
    .from(DB.LEAD_TASKS.TABLE)
    .delete()
    .eq("id", taskId);

  if (error) throw new Error(error.message ?? "Failed to delete task.");
}
