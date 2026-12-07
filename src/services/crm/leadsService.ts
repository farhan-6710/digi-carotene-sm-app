import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { toLeadColumns } from "@/services/crm/leadColumns";
import type { LeadPatch, UpdateLeadAddressInput } from "@/features/crm/types/leadActionTypes";
import type { Lead, LeadInput, LeadStageHistoryEntry } from "@/features/crm/types/types";

const PAGE_SIZE = 1000;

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
