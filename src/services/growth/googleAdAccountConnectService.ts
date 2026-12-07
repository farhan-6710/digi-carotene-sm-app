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
  const developerToken = form.developerToken.trim();
  const oauthClientId = form.oauthClientId.trim();
  const oauthClientSecret = form.oauthClientSecret.trim();
  const oauthRefreshToken = form.oauthRefreshToken.trim();

  if (!oauthClientId || !oauthClientSecret || !oauthRefreshToken) {
    throw new Error(
      "Paste OAuth client ID, client secret, and refresh token so we can reach Google Ads.",
    );
  }

  const existing = await findAdByExternalId("google_ads", customerId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected. Edit it from the list to refresh credentials.`,
    );
  }

  let info;
  try {
    info = await fetchGoogleAdsCustomerInfo({
      customerId,
      managerId,
      developerToken,
      oauthClientId,
      oauthClientSecret,
      oauthRefreshToken,
    });
  } catch (error) {
    // Google Ads REST may fail CORS in some browsers (unlike Meta Graph).
    // Still save credentials so Manage Accounts works; Refetch retries from TS.
    const message = error instanceof Error ? error.message : "";
    const isNetwork =
      /failed to fetch|networkerror|load failed|cors/i.test(message) ||
      error instanceof TypeError;
    if (!isNetwork) throw error;
    info = {
      customerId,
      accountName: form.accountName.trim(),
      currency: form.currencyCode.trim() || "INR",
    };
  }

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
      developer_token: developerToken,
      oauth_client_id: oauthClientId,
      oauth_client_secret: oauthClientSecret,
      oauth_refresh_token: oauthRefreshToken,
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
