import { DB } from "@/services/db";
import { normalizeGoogleCustomerId } from "@/services/growth/googleAdsService";
import { resolveClientName } from "@/services/growth/growthAccountLookupService";
import { mapAd, normalizeClientId } from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

export async function updateGoogleAdAccount(id, form) {
  const clientId = normalizeClientId(form.clientId);

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update({
      platform: "google_ads",
      client_id: clientId,
      client_name: clientId ? await resolveClientName(clientId) : "",
      account_name: form.accountName.trim(),
      ad_account_id: normalizeGoogleCustomerId(form.adAccountId),
      currency_code: form.currencyCode.trim() || "INR",
      manager_id: normalizeGoogleCustomerId(form.managerId),
    })
    .eq("id", id)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapAd(data);
}
