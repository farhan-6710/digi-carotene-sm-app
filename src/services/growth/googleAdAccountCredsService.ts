import { DB } from "@/services/db";
import type { GoogleAdsApiSession } from "@/services/growth/googleAdsService";
import { supabase } from "@/services/supabaseClient";

/** The customer and manager ids for a saved Google ad account. */
export async function openGoogleAdsSessionForAccount(
  adAccountRowId: string,
): Promise<GoogleAdsApiSession> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select("ad_account_id, manager_id")
    .eq("id", adAccountRowId)
    .eq("platform", "google_ads")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Google Ads account not found.");

  const row = data as { ad_account_id: string; manager_id: string | null };
  return { customerId: row.ad_account_id, managerId: row.manager_id ?? "" };
}
