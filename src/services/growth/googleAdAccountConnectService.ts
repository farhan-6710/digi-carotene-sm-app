import type { AdAccount, AdAccountForm } from "@/features/growth-and-analytics/types/accounts";
import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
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
  mapAd,
  normalizeClientId,
} from "@/services/growth/growthAccountMappers";
import type { AdRow } from "@/services/growth/growthAccountMappers";
import { supabase } from "@/services/supabaseClient";

export async function connectGoogleAdAccount(
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const customerId = normalizeGoogleCustomerId(form.adAccountId);
  const managerId = normalizeGoogleCustomerId(form.managerId);

  const existing = await findAdByExternalId("google_ads", customerId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected.`,
    );
  }

  const info = await fetchGoogleAdsCustomerInfo({ customerId, managerId });
  const currencyCode = form.currencyCode.trim() || info.currency || "INR";
  const clientId = normalizeClientId(form.clientId);
  const clientName = clientId ? await resolveClientName(clientId) : "";

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .insert({
      platform: "google_ads",
      client_id: clientId,
      client_name: clientName,
      account_name: form.accountName.trim() || info.accountName,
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

  const account = mapAd(data as AdRow);
  await triggerGoogleAdAccountBackfill(account.id, undefined, options);
  return account;
}
