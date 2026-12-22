import { DB } from "@/services/db";
import { mapAd, toInsertRow } from "@/services/growth/adMappers";
import { replaceAccountRows } from "@/services/growth/adRowsService";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdsByAdset(adAccountId, adsetId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .select(DB.GROWTH_AD_AD.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .order("ad_name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapAd);
}

export async function fetchAdById(adAccountId, adId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .select(DB.GROWTH_AD_AD.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("ad_id", adId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return mapAd(data);
}

export function replaceAdsForAccount(adAccountId, rows) {
  return replaceAccountRows(DB.GROWTH_AD_AD, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)));
}
