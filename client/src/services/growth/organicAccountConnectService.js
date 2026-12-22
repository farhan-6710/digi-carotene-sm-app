import { DB } from "@/services/db";
import { findOrganicByMetaId } from "@/services/growth/growthAccountLookupService";
import {
  isDuplicateAccountError,
  normalizeClientId,
} from "@/services/growth/growthAccountMappers";
import { runInstagramBackfill } from "@/services/growth/instagramBackfillService";
import { createInstagramProfile } from "@/services/growth/instagramProfilesService";
import { fetchMetaOrganicInfo } from "@/services/growth/metaAccountService";
import { supabase } from "@/services/supabaseClient";

export async function connectOrganicAccount(form, options) {
  const metaAccountId = form.account_id.trim();
  const existing = await findOrganicByMetaId(form.platform, metaAccountId);
  if (existing) {
    throw new Error(
      `"${existing.account_name}" is already connected.`,
    );
  }

  const info = await fetchMetaOrganicInfo(form.platform, metaAccountId);

  const { data: account, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .insert({
      platform: form.platform,
      account_name: form.account_name.trim() || info.accountName,
      account_id: metaAccountId,
      followers: info.followers,
      profile_picture: info.profilePicture,
      is_active: true,
      client_id: normalizeClientId(form.client_id),
    })
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This account is already connected.");
    }
    throw new Error(error.message);
  }


  if (form.platform === "instagram") {
    const profile = await createInstagramProfile({
      instagramId: metaAccountId,
      username: account.account_name,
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
