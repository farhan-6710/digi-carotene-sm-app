import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type { CreateLeadAttachmentInput } from "@/features/crm/types/activityInputTypes";
import type { LeadAttachment } from "@/features/crm/types/activityTypes";

export async function fetchLeadAttachments(
  leadId: string,
): Promise<LeadAttachment[]> {
  const { data, error } = await supabase
    .from(DB.LEAD_ATTACHMENTS.TABLE)
    .select(DB.LEAD_ATTACHMENTS.SELECT)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as LeadAttachment[];
}

export async function createLeadAttachment(
  leadId: string,
  input: CreateLeadAttachmentInput,
): Promise<LeadAttachment> {
  const url = input.url.trim();
  if (!url) throw new Error("Attachment link is required.");

  const label = input.label?.trim() || null;

  const { data, error } = await supabase
    .from(DB.LEAD_ATTACHMENTS.TABLE)
    .insert({ lead_id: leadId, url, label })
    .select(DB.LEAD_ATTACHMENTS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to add attachment.");
  return data as LeadAttachment;
}

export async function deleteLeadAttachment(
  attachmentId: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.LEAD_ATTACHMENTS.TABLE)
    .delete()
    .eq("id", attachmentId);

  if (error) throw new Error(error.message ?? "Failed to delete attachment.");
}
