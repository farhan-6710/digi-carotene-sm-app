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
import { fetchMetaOrganicInfo } from "@/services/growth/metaAccountService";
import { supabase } from "@/services/supabaseClient";

export async function connectOrganicAccount(
  form: OrganicAccountForm,
  options?: BackfillProgressOptions,
): Promise<OrganicAccount> {
  const metaAccountId = form.accountId.trim();
  const existing = await findOrganicByMetaId(form.platform, metaAccountId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected.`,
    );
  }

  const info = await fetchMetaOrganicInfo(form.platform, metaAccountId);

  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .insert({
      platform: form.platform,
      account_name: form.accountName.trim() || info.accountName,
      account_id: metaAccountId,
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
      followersCount: account.followers,
      organicAccountId: account.id,
    });
    await runInstagramBackfill(
      profile.id,
      metaAccountId,
      account.id,
      options,
    );
  }

  return account;
}
