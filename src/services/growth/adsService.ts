import type { Ad } from "@/features/growth-and-analytics/types/ads";
import { DB } from "@/services/db";
import { mapAd, toInsertRow } from "@/services/growth/adMappers";
import type { AdMasterInsert, AdRow } from "@/services/growth/adMappers";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdsByAdset(
  adAccountId: string,
  adsetId: string,
): Promise<Ad[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .select(DB.GROWTH_AD_AD.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .order("ad_name", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdRow[]).map(mapAd);
}

export async function fetchAdById(
  adAccountId: string,
  adId: string,
): Promise<Ad | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .select(DB.GROWTH_AD_AD.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("ad_id", adId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return mapAd(data as AdRow);
}

export async function replaceAdsForAccount(
  adAccountId: string,
  rows: AdMasterInsert[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId);

  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .insert(rows.map((row) => toInsertRow(adAccountId, row)));

  if (insertError) throw new Error(insertError.message);
}

export async function upsertAdMaster(
  adAccountId: string,
  row: AdMasterInsert,
): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .upsert(toInsertRow(adAccountId, row), { onConflict: "ad_account_id,ad_id" });

  if (error) throw new Error(error.message);
}

export async function clearAdsForAccount(adAccountId: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_AD.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId);

  if (error) throw new Error(error.message);
}
