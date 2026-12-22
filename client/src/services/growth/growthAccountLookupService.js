import { fetchClientById } from "@/services/clients/clientsService";
import { DB } from "@/services/db";
import { mapAd, mapOrganic } from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

// Resolves the display name for a linked client. Ad accounts keep a client_name
// column for display, so we look it up from the selected client id.
export async function resolveClientName(clientId) {
  const client = await fetchClientById(clientId);
  return client?.client_name ?? "";
}

export async function findOrganicByMetaId(platform, metaAccountId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("platform", platform)
    .eq("account_id", metaAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapOrganic(data) : null;
}

export async function findAdByExternalId(platform, externalAdAccountId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .eq("platform", platform)
    .eq("ad_account_id", externalAdAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAd(data) : null;
}
