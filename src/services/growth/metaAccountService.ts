import {
  META_ACCOUNT_FIELDS,
  META_API_VERSION,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import type {
  GrowthPlatform,
  MetaAdInfo,
  MetaOrganicInfo,
} from "@/features/growth-and-analytics/types/types";
import { graphGet } from "@/services/growth/metaService";

export async function fetchMetaOrganicInfo(
  platform: GrowthPlatform,
  accountId: string,
): Promise<MetaOrganicInfo> {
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
    accountName: (data.name as string) ?? (data.username as string) ?? "",
    followers:
      (data.followers_count as number) ?? (data.fan_count as number) ?? 0,
    profilePicture: (data.profile_picture_url as string) ?? null,
  };
}

export async function fetchMetaAdInfo(
  adAccountId: string,
): Promise<MetaAdInfo> {
  const normalizedId = adAccountId.startsWith("act_")
    ? adAccountId
    : `act_${adAccountId}`;

  const data = await graphGet(META_API_VERSION.ads, normalizedId, {
    fields: META_ACCOUNT_FIELDS.ad,
  });

  return {
    accountName: (data.name as string) ?? "",
    currency: (data.currency as string) ?? "",
  };
}
