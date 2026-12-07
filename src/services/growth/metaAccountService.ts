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
import { BRAND } from "@/shared/constants/brand";

export async function fetchMetaOrganicInfo(
  platform: GrowthPlatform,
  accountId: string,
  accessToken: string,
): Promise<MetaOrganicInfo> {
  const isInstagram = platform === "instagram";
  const data = await graphGet(
    isInstagram ? META_API_VERSION.instagram : META_API_VERSION.facebook,
    accountId,
    {
      fields: isInstagram
        ? META_ACCOUNT_FIELDS.instagram
        : META_ACCOUNT_FIELDS.facebook,
      access_token: accessToken,
    },
  );

  return {
    accountName: (data.name as string) ?? (data.username as string) ?? "",
    followers:
      (data.followers_count as number) ?? (data.fan_count as number) ?? 0,
    profilePicture: (data.profile_picture_url as string) ?? null,
  };
}

/**
 * Page Insights / posts require a Page Access Token.
 * System User long-lived tokens are not Page tokens — exchange via this call
 * when the Page is assigned to that system user.
 */
export async function fetchFacebookPageAccessToken(
  pageId: string,
  accessToken: string,
): Promise<string> {
  const data = await graphGet(META_API_VERSION.facebook, pageId, {
    fields: "access_token",
    access_token: accessToken,
  });

  const pageToken = (data.access_token as string | undefined)?.trim();
  if (!pageToken) {
    throw new Error(
      `Could not get a Page Access Token for this Facebook Page. Assign the Page to the system user (ANALYZE or higher), then reconnect with ${BRAND.name}’s long-lived token.`,
    );
  }

  return pageToken;
}

export async function fetchMetaAdInfo(
  adAccountId: string,
  accessToken: string,
): Promise<MetaAdInfo> {
  const normalizedId = adAccountId.startsWith("act_")
    ? adAccountId
    : `act_${adAccountId}`;

  const data = await graphGet(META_API_VERSION.ads, normalizedId, {
    fields: META_ACCOUNT_FIELDS.ad,
    access_token: accessToken,
  });

  return {
    accountName: (data.name as string) ?? "",
    currency: (data.currency as string) ?? "",
  };
}
