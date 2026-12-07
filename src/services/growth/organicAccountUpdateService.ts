import type {
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { DB } from "@/services/db";
import { mapOrganic, normalizeClientId } from "@/services/growth/growthAccountMappers";
import type { OrganicRow } from "@/services/growth/growthAccountMappers";
import { clearOrganicCachedMetrics } from "@/services/growth/growthMetaSyncService";
import { rerunInstagramBackfillForOrganicAccount } from "@/services/growth/instagramBackfillService";
import { fetchInstagramProfileByOrganicAccountId } from "@/services/growth/instagramProfilesService";
import {
  fetchFacebookPageAccessToken,
  fetchMetaOrganicInfo,
} from "@/services/growth/metaAccountService";
import { supabase } from "@/services/supabaseClient";

export async function updateOrganicAccount(
  id: string,
  form: OrganicAccountForm,
  options?: BackfillProgressOptions,
): Promise<OrganicAccount> {
  const token = form.accessToken.trim();
  const metaAccountId = form.accountId.trim();
  const columns: Record<string, unknown> = {
    platform: form.platform,
    account_name: form.accountName.trim(),
    account_id: metaAccountId,
    client_id: normalizeClientId(form.clientId),
  };

  if (token) {
    const storedToken =
      form.platform === "facebook"
        ? await fetchFacebookPageAccessToken(metaAccountId, token)
        : token;
    const info = await fetchMetaOrganicInfo(
      form.platform,
      metaAccountId,
      storedToken,
    );
    columns.access_token = storedToken;
    columns.followers = info.followers;
    columns.profile_picture = info.profilePicture;
  }

  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);

  const account = mapOrganic(data as OrganicRow);

  if (form.platform === "instagram" && token) {
    const existingProfile = await fetchInstagramProfileByOrganicAccountId(id);
    if (existingProfile) {
      await clearOrganicCachedMetrics(id);
      await rerunInstagramBackfillForOrganicAccount(id, token, options);
    }
  }

  return account;
}

export async function deleteOrganicAccount(id: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}
