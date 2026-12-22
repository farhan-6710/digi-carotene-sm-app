import { DB } from "@/services/db";
import { updateGoogleAdAccount } from "@/services/growth/googleAdAccountUpdateService";
import { resolveClientName } from "@/services/growth/growthAccountLookupService";
import {
  mapAd,
  normalizeClientId,
  normalizeMetaAdAccountId,
} from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

export async function updateAdAccount(id, form) {
  if (form.platform === "google_ads") {
    return updateGoogleAdAccount(id, form);
  }
  return updateMetaAdAccount(id, form);
}

async function updateMetaAdAccount(id, form) {
  const metaAdAccountId = normalizeMetaAdAccountId(form.adAccountId);
  const currencyCode = form.currencyCode.trim() || "INR";
  const clientId = normalizeClientId(form.clientId);
  const columns = {
    platform: "meta_ads",
    client_id: clientId,
    client_name: clientId ? await resolveClientName(clientId) : "",
    account_name: form.accountName.trim(),
    ad_account_id: metaAdAccountId,
    currency_code: currencyCode,
  };

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapAd(data);
}

export async function deleteAdAccount(id) {
  const { error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}
