import { DB } from "@/services/db";
import { triggerGoogleAdAccountBackfill } from "@/services/growth/googleAdBackfillService";
import { fetchGoogleAdsCustomerInfo } from "@/services/growth/googleAdsCustomerService";
import { normalizeGoogleCustomerId } from "@/services/growth/googleAdsService";
import {
  findAdByExternalId,
  resolveClientName,
} from "@/services/growth/growthAccountLookupService";
import {
  isDuplicateAccountError,
  normalizeClientId,
} from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

export async function connectGoogleAdAccount(form, options) {
  const customerId = normalizeGoogleCustomerId(form.ad_account_id);
  const managerId = normalizeGoogleCustomerId(form.manager_id);

  const existing = await findAdByExternalId("google_ads", customerId);
  if (existing) {
    throw new Error(
      `"${existing.account_name}" is already connected.`,
    );
  }

  const info = await fetchGoogleAdsCustomerInfo({ customerId, managerId });
  const currencyCode = form.currency_code.trim() || info.currency || "INR";
  const clientId = normalizeClientId(form.client_id);
  const clientName = clientId ? await resolveClientName(clientId) : "";

  const { data: account, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .insert({
      platform: "google_ads",
      client_id: clientId,
      client_name: clientName,
      account_name: form.account_name.trim() || info.accountName,
      ad_account_id: info.customerId || customerId,
      currency_code: currencyCode,
      manager_id: managerId,
    })
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This Google ad account is already connected.");
    }
    throw new Error(error.message);
  }

  await triggerGoogleAdAccountBackfill(account.id, undefined, options);
  return account;
}
