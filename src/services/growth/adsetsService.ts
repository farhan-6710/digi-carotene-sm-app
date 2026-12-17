import type { Adset } from "@/features/growth-and-analytics/types/adsets";
import { DB } from "@/services/db";
import { mapAdset, toInsertRow } from "@/services/growth/adsetMappers";
import type { AdsetMasterInsert, AdsetRow } from "@/services/growth/adsetMappers";
import { replaceAccountRows } from "@/services/growth/adRowsService";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdsetsByCampaign(
  adAccountId: string,
  campaignId: string,
): Promise<Adset[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ADSETS.TABLE)
    .select(DB.GROWTH_AD_ADSETS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .order("adset_name", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdsetRow[]).map(mapAdset);
}

export async function fetchAdsetById(
  adAccountId: string,
  adsetId: string,
): Promise<Adset | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ADSETS.TABLE)
    .select(DB.GROWTH_AD_ADSETS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return mapAdset(data as AdsetRow);
}

export function replaceAdsetsForAccount(adAccountId: string, rows: AdsetMasterInsert[]): Promise<void> {
  return replaceAccountRows(DB.GROWTH_AD_ADSETS, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)));
}
