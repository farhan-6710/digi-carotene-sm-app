import { DB } from "@/services/db";
import { mapAdset, toInsertRow } from "@/services/growth/adsetMappers";
import { replaceAccountRows } from "@/services/growth/adRowsService";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdsetsByCampaign(adAccountId, campaignId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ADSETS.TABLE)
    .select(DB.GROWTH_AD_ADSETS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .order("adset_name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapAdset);
}

export async function fetchAdsetById(adAccountId, adsetId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ADSETS.TABLE)
    .select(DB.GROWTH_AD_ADSETS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return mapAdset(data);
}

export function replaceAdsetsForAccount(adAccountId, rows) {
  return replaceAccountRows(DB.GROWTH_AD_ADSETS, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)));
}
