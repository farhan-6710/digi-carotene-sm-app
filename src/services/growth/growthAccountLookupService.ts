import type { AdAccount, OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";
import { fetchClientById } from "@/services/clients/clientsService";
import { DB } from "@/services/db";
import { mapAd, mapOrganic } from "@/services/growth/growthAccountMappers";
import type { AdRow, OrganicRow } from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

// Resolves the display name for a linked client. Ad accounts keep a client_name
// column for display, so we look it up from the selected client id.
export async function resolveClientName(clientId: string): Promise<string> {
  const client = await fetchClientById(clientId);
  return client?.client_name ?? "";
}

export async function findOrganicByMetaId(
  platform: OrganicAccount["platform"],
  metaAccountId: string,
): Promise<OrganicAccount | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("platform", platform)
    .eq("account_id", metaAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapOrganic(data as OrganicRow) : null;
}

export async function findAdByExternalId(
  platform: AdAccountKind,
  externalAdAccountId: string,
): Promise<AdAccount | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .eq("platform", platform)
    .eq("ad_account_id", externalAdAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAd(data as AdRow) : null;
}
