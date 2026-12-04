import { toE164 } from "@/features/crm/utils/leadPhoneUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type {
  Lead,
  LeadInput,
  LeadNote,
  LeadStage,
  LeadStageHistoryEntry,
} from "@/features/crm/types/types";

const PAGE_SIZE = 1000;

export type UpdateLeadAddressInput = {
  address: string | null;
};

/** Inline edits from the board, detail header and bulk-free single actions. */
export type LeadPatch = Partial<{
  stage: LeadStage;
  owner_id: string;
  lost_reason: string | null;
  lost_note: string | null;
  expected_value_monthly: number | null;
  lead_score: number | null;
  tags: string[];
}>;

function toLeadColumns(input: LeadInput) {
  const phone = input.phone?.trim() || null;
  return {
    name: input.name.trim(),
    company: input.company?.trim() || null,
    email: input.email?.trim().toLowerCase() || null,
    phone,
    phone_e164: toE164(phone),
    source: input.source,
    campaign: input.campaign?.trim() || null,
    stage: input.stage,
    service_interest: input.serviceInterest,
    expected_value_monthly: input.expectedValueMonthly,
    industry: input.industry,
    city: input.city?.trim() || null,
    lead_score: input.leadScore,
    tags: input.tags,
    lost_reason: input.lostReason,
    lost_note: input.lostNote?.trim() || null,
  };
}

/** Every visible lead (RLS limits Sales Executives to their own). Pages past Supabase's 1,000-row cap. */
export async function fetchLeads(options: { deleted?: boolean } = {}): Promise<Lead[]> {
  const rows: Lead[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    let query = supabase
      .from(DB.LEADS.TABLE)
      .select(DB.LEADS.SELECT)
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    query = options.deleted
      ? query.not("deleted_at", "is", null)
      : query.is("deleted_at", null);

    const { data, error } = await query;
    if (error) throw error;
    rows.push(...((data ?? []) as unknown as Lead[]));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

export async function fetchLeadById(leadId: string): Promise<Lead | null> {
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .select(DB.LEADS.SELECT)
    .eq("id", leadId)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as Lead | null) ?? null;
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .insert({ ...toLeadColumns(input), owner_id: input.ownerId })
    .select(DB.LEADS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to create lead.");
  return data as unknown as Lead;
}

/** Owner is only sent when it changed, so Sales Executives can save their own leads. */
export async function updateLead(
  leadId: string,
  input: LeadInput,
  ownerChanged: boolean,
): Promise<Lead> {
  const columns = ownerChanged && input.ownerId
    ? { ...toLeadColumns(input), owner_id: input.ownerId }
    : toLeadColumns(input);
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .update(columns)
    .eq("id", leadId)
    .select(DB.LEADS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update lead.");
  return data as unknown as Lead;
}

export async function patchLead(leadId: string, patch: LeadPatch): Promise<Lead> {
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .update(patch)
    .eq("id", leadId)
    .select(DB.LEADS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update lead.");
  return data as unknown as Lead;
}

export async function updateLeadAddress(
  leadId: string,
  input: UpdateLeadAddressInput,
): Promise<Lead> {
  const { data, error } = await supabase
    .from(DB.LEADS.TABLE)
    .update({ address: input.address?.trim() || null })
    .eq("id", leadId)
    .select(DB.LEADS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update address.");
  return data as unknown as Lead;
}

export async function fetchLeadStageHistory(
  leadId: string,
): Promise<LeadStageHistoryEntry[]> {
  const { data, error } = await supabase
    .from(DB.LEAD_STAGE_HISTORY.TABLE)
    .select(DB.LEAD_STAGE_HISTORY.SELECT)
    .eq("lead_id", leadId)
    .order("changed_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as LeadStageHistoryEntry[];
}

export async function fetchLeadNotes(leadId: string): Promise<LeadNote[]> {
  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .select(DB.LEAD_NOTES.SELECT)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as LeadNote[];
}

export async function createLeadNote(leadId: string, body: string): Promise<LeadNote> {
  const nextBody = body.trim();
  if (!nextBody) throw new Error("Note cannot be empty.");

  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .insert({ lead_id: leadId, body: nextBody })
    .select(DB.LEAD_NOTES.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to save note.");
  return data as unknown as LeadNote;
}

export async function updateLeadNote(noteId: string, body: string): Promise<LeadNote> {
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
  return data as unknown as LeadNote;
}

export async function deleteLeadNote(noteId: string): Promise<void> {
  const { data, error } = await supabase
    .from(DB.LEAD_NOTES.TABLE)
    .delete()
    .eq("id", noteId)
    .select("id");

  if (error) throw new Error(error.message ?? "Failed to delete note.");
  if (!data?.length) throw new Error("Only the author or an admin can delete this note.");
}
