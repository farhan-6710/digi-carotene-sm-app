import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

export async function fetchLeadAttachments(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_ATTACHMENTS.TABLE)
    .select(DB.LEAD_ATTACHMENTS.SELECT)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function deleteLeadAttachment(attachmentId) {
  const { error } = await supabase
    .from(DB.LEAD_ATTACHMENTS.TABLE)
    .delete()
    .eq("id", attachmentId);

  if (error) throw new Error(error.message ?? "Failed to delete attachment.");
}
