import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

export async function fetchLeadNotes(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .select(DB.LEAD_NOTES.SELECT)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createLeadNote(leadId, body) {
  const nextBody = body.trim();
  if (!nextBody) throw new Error("Note cannot be empty.");

  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .insert({ lead_id: leadId, body: nextBody })
    .select(DB.LEAD_NOTES.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to save note.");
  return data;
}

export async function updateLeadNote(noteId, body) {
  const nextBody = body.trim();
  if (!nextBody) throw new Error("Note cannot be empty.");

  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .update({ body: nextBody })
    .eq("id", noteId)
    .select(DB.LEAD_NOTES.SELECT)
    .maybeSingle();

  if (error) throw new Error(error.message ?? "Failed to update note.");
  if (!data) throw new Error("Only the author or an admin can edit this note.");
  return data;
}

export async function deleteLeadNote(noteId) {
  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .delete()
    .eq("id", noteId)
    .select("id");

  if (error) throw new Error(error.message ?? "Failed to delete note.");
  if (!data?.length) throw new Error("Only the author or an admin can delete this note.");
}
