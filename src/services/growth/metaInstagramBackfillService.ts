import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGet, graphGetAll } from "@/services/growth/metaService";

export type IgBackfillMediaItem = {
  id: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
  media_url?: string;
  thumbnail_url?: string;
};

export type IgBackfillProfile = {
  username: string;
  followersCount: number;
};

export async function fetchInstagramBackfillProfile(
  instagramId: string,
  accessToken: string,
): Promise<IgBackfillProfile> {
  const data = await graphGet(
    META_API_VERSION.instagramBackfill,
    instagramId,
    {
      fields: "followers_count,username",
      access_token: accessToken,
    },
  );

  return {
    username: (data.username as string) ?? "",
    followersCount: (data.followers_count as number) ?? 0,
  };
}

export async function fetchInstagramBackfillMedia(
  instagramId: string,
  accessToken: string,
): Promise<IgBackfillMediaItem[]> {
  return graphGetAll<IgBackfillMediaItem>(
    META_API_VERSION.instagramBackfill,
    `${instagramId}/media`,
    {
      fields:
        "id,caption,media_type,media_product_type,timestamp,like_count,comments_count,media_url,thumbnail_url",
      limit: "100",
      access_token: accessToken,
    },
  );
}
