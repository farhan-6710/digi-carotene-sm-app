import type { AdAccount, OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import { DB } from "@/services/db";
import { mapAd, mapOrganic } from "@/services/growth/growthAccountMappers";
import type { AdRow, OrganicRow } from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

export async function fetchOrganicAccounts(): Promise<OrganicAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as OrganicRow[]).map(mapOrganic);
}

export async function fetchOrganicAccountById(
  accountId: string,
): Promise<OrganicAccount | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("id", accountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapOrganic(data as OrganicRow) : null;
}

export async function fetchAdAccounts(): Promise<AdAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdRow[]).map(mapAd);
}

// Client portal: only the organic accounts linked to this client.
export async function fetchOrganicAccountsByClientId(
  clientId: string,
): Promise<OrganicAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("client_id", clientId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as OrganicRow[]).map(mapOrganic);
}

// Client portal: only the ad accounts linked to this client.
export async function fetchAdAccountsByClientId(
  clientId: string,
): Promise<AdAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .eq("client_id", clientId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdRow[]).map(mapAd);
}
