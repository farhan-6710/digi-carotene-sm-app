import type { AdAccount, AdAccountForm } from "@/features/growth-and-analytics/types/accounts";
import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { DB } from "@/services/db";
import { triggerGoogleAdAccountBackfill } from "@/services/growth/googleAdBackfillService";
import { fetchGoogleAdsCustomerInfo } from "@/services/growth/googleAdsCustomerService";
import { normalizeGoogleCustomerId } from "@/services/growth/googleAdsService";
import { resolveClientName } from "@/services/growth/growthAccountLookupService";
import { mapAd, normalizeClientId } from "@/services/growth/growthAccountMappers";
import type { AdRow } from "@/services/growth/growthAccountMappers";
import { clearAdCachedMetrics } from "@/services/growth/growthMetaSyncService";
import { supabase } from "@/services/supabaseClient";

export async function updateGoogleAdAccount(
  id: string,
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const customerId = normalizeGoogleCustomerId(form.adAccountId);
  const managerId = normalizeGoogleCustomerId(form.managerId);
  const currencyCode = form.currencyCode.trim() || "INR";
  const clientId = normalizeClientId(form.clientId);
  const developerToken = form.developerToken.trim();
  const oauthClientId = form.oauthClientId.trim();
  const oauthClientSecret = form.oauthClientSecret.trim();
  const oauthRefreshToken = form.oauthRefreshToken.trim();

  const columns: Record<string, unknown> = {
    platform: "google_ads",
    client_id: clientId,
    client_name: clientId ? await resolveClientName(clientId) : "",
    account_name: form.accountName.trim(),
    ad_account_id: customerId,
    currency_code: currencyCode,
    manager_id: managerId,
  };

  const refreshingCreds =
    Boolean(developerToken) &&
    Boolean(oauthClientId) &&
    Boolean(oauthClientSecret) &&
    Boolean(oauthRefreshToken);

  if (refreshingCreds) {
    const info = await fetchGoogleAdsCustomerInfo({
      customerId,
      managerId,
      developerToken,
      oauthClientId,
      oauthClientSecret,
      oauthRefreshToken,
    });
    columns.ad_account_id = info.customerId || customerId;
    if (info.currency && !form.currencyCode.trim()) {
      columns.currency_code = info.currency;
    }
    columns.developer_token = developerToken;
    columns.oauth_client_id = oauthClientId;
    columns.oauth_client_secret = oauthClientSecret;
    columns.oauth_refresh_token = oauthRefreshToken;
  }

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);

  const account = mapAd(data as AdRow);
  if (refreshingCreds) {
    await clearAdCachedMetrics(id);
    await triggerGoogleAdAccountBackfill(account.id, undefined, options);
  }

  return account;
}
