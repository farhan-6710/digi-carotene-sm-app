import type {
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { DB } from "@/services/db";
import { findOrganicByMetaId } from "@/services/growth/growthAccountLookupService";
import {
  isDuplicateAccountError,
  mapOrganic,
  normalizeClientId,
} from "@/services/growth/growthAccountMappers";
import type { OrganicRow } from "@/services/growth/growthAccountMappers";
import { runInstagramBackfill } from "@/services/growth/instagramBackfillService";
import { createInstagramProfile } from "@/services/growth/instagramProfilesService";
import {
  fetchFacebookPageAccessToken,
  fetchMetaOrganicInfo,
} from "@/services/growth/metaAccountService";
import { supabase } from "@/services/supabaseClient";
import { BRAND } from "@/shared/constants/brand";

export async function connectOrganicAccount(
  form: OrganicAccountForm,
  options?: BackfillProgressOptions,
): Promise<OrganicAccount> {
  const token = form.accessToken.trim();
  if (!token) {
    throw new Error(
      `Paste ${BRAND.name}’s long-lived access token so we can fetch data from Meta.`,
    );
  }

  const metaAccountId = form.accountId.trim();
  const existing = await findOrganicByMetaId(form.platform, metaAccountId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected. Edit it from the list to refresh the token.`,
    );
  }

  // Facebook Page Insights need a Page token; exchange system-user tokens on connect.
  const storedToken =
    form.platform === "facebook"
      ? await fetchFacebookPageAccessToken(metaAccountId, token)
      : token;

  const info = await fetchMetaOrganicInfo(
    form.platform,
    metaAccountId,
    storedToken,
  );

  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .insert({
      platform: form.platform,
      account_name: form.accountName.trim() || info.accountName,
      account_id: metaAccountId,
      access_token: storedToken,
      followers: info.followers,
      profile_picture: info.profilePicture,
      is_active: true,
      client_id: normalizeClientId(form.clientId),
    })
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This account is already connected.");
    }
    throw new Error(error.message);
  }

  const account = mapOrganic(data as OrganicRow);

  if (form.platform === "instagram") {
    const profile = await createInstagramProfile({
      instagramId: metaAccountId,
      username: account.accountName,
      accessToken: token,
      followersCount: account.followers,
      organicAccountId: account.id,
    });
    await runInstagramBackfill(
      profile.id,
      metaAccountId,
      token,
      account.id,
      options,
    );
  }

  return account;
}
