import {
  META_ACCOUNT_FIELDS,
  META_API_VERSION,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGet } from "@/services/growth/metaService";

export async function fetchMetaOrganicInfo(platform, accountId) {
  const isInstagram = platform === "instagram";
  const data = await graphGet(
    isInstagram ? META_API_VERSION.instagram : META_API_VERSION.facebook,
    accountId,
    {
      fields: isInstagram
        ? META_ACCOUNT_FIELDS.instagram
        : META_ACCOUNT_FIELDS.facebook,
    },
    !isInstagram,
  );

  return {
    accountName: data.name ?? data.username ?? "",
    followers:
      data.followers_count ?? data.fan_count ?? 0,
    profilePicture: data.profile_picture_url ?? null,
  };
}

export async function fetchMetaAdInfo(adAccountId) {
  const normalizedId = adAccountId.startsWith("act_")
    ? adAccountId
    : `act_${adAccountId}`;

  const data = await graphGet(META_API_VERSION.ads, normalizedId, {
    fields: META_ACCOUNT_FIELDS.ad,
  });

  return {
    accountName: data.name ?? "",
    currency: data.currency ?? "",
  };
}
