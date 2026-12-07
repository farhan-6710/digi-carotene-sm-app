import type { AdAccount, AdAccountForm } from "@/features/growth-and-analytics/types/accounts";
import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { DB } from "@/services/db";
import { rerunAdBackfillForAccount } from "@/services/growth/adBackfillService";
import { updateGoogleAdAccount } from "@/services/growth/googleAdAccountUpdateService";
import { resolveClientName } from "@/services/growth/growthAccountLookupService";
import {
  mapAd,
  normalizeClientId,
  normalizeMetaAdAccountId,
} from "@/services/growth/growthAccountMappers";
import type { AdRow } from "@/services/growth/growthAccountMappers";
import { clearAdCachedMetrics } from "@/services/growth/growthMetaSyncService";
import { supabase } from "@/services/supabaseClient";

export async function updateAdAccount(
  id: string,
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  if (form.platform === "google_ads") {
    return updateGoogleAdAccount(id, form, options);
  }
  return updateMetaAdAccount(id, form, options);
}

async function updateMetaAdAccount(
  id: string,
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const token = form.accessToken.trim();
  const metaAdAccountId = normalizeMetaAdAccountId(form.adAccountId);
  const currencyCode = form.currencyCode.trim() || "INR";
  const clientId = normalizeClientId(form.clientId);
  const columns: Record<string, unknown> = {
    platform: "meta_ads",
    client_id: clientId,
    client_name: clientId ? await resolveClientName(clientId) : "",
    account_name: form.accountName.trim(),
    ad_account_id: metaAdAccountId,
    currency_code: currencyCode,
  };

  if (token) {
    columns.access_token = token;
  }

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);

  const account = mapAd(data as AdRow);
  if (token) {
    await clearAdCachedMetrics(id);
    await rerunAdBackfillForAccount(id, metaAdAccountId, token, options);
  }

  return account;
}

export async function deleteAdAccount(id: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}
