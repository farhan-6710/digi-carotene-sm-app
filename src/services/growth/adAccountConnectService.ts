import type { AdAccount, AdAccountForm } from "@/features/growth-and-analytics/types/accounts";
import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { DB } from "@/services/db";
import { runAdBackfill } from "@/services/growth/adBackfillService";
import { connectGoogleAdAccount } from "@/services/growth/googleAdAccountConnectService";
import {
  findAdByExternalId,
  resolveClientName,
} from "@/services/growth/growthAccountLookupService";
import {
  isDuplicateAccountError,
  mapAd,
  normalizeClientId,
  normalizeMetaAdAccountId,
} from "@/services/growth/growthAccountMappers";
import type { AdRow } from "@/services/growth/growthAccountMappers";
import { fetchMetaAdInfo } from "@/services/growth/metaAccountService";
import { supabase } from "@/services/supabaseClient";

export async function connectAdAccount(
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  if (form.platform === "google_ads") {
    return connectGoogleAdAccount(form, options);
  }
  return connectMetaAdAccount(form, options);
}

async function connectMetaAdAccount(
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const token = form.accessToken.trim();
  if (!token) {
    throw new Error(
      "Paste the access token so we can fetch the ad account from Meta.",
    );
  }

  const metaAdAccountId = normalizeMetaAdAccountId(form.adAccountId);
  const existing = await findAdByExternalId("meta_ads", metaAdAccountId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected. Edit it from the list to refresh the token.`,
    );
  }

  const info = await fetchMetaAdInfo(metaAdAccountId, token);
  const currencyCode = form.currencyCode.trim() || info.currency || "INR";
  const clientId = normalizeClientId(form.clientId);
  const clientName = clientId ? await resolveClientName(clientId) : "";

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .insert({
      platform: "meta_ads",
      client_id: clientId,
      client_name: clientName,
      account_name: form.accountName.trim() || info.accountName,
      ad_account_id: metaAdAccountId,
      access_token: token,
      currency_code: currencyCode,
    })
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This ad account is already connected.");
    }
    throw new Error(error.message);
  }

  const account = mapAd(data as AdRow);
  await runAdBackfill(account.id, metaAdAccountId, token, options);

  return account;
}
