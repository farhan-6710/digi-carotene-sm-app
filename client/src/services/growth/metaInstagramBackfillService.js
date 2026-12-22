import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGet, graphGetAll } from "@/services/growth/metaService";

export async function fetchInstagramBackfillProfile(instagramId) {
  const data = await graphGet(
    META_API_VERSION.instagramBackfill,
    instagramId,
    {
      fields: "followers_count,username",
    },
  );

  return {
    username: data.username ?? "",
    followersCount: data.followers_count ?? 0,
  };
}

export async function fetchInstagramBackfillMedia(instagramId) {
  return graphGetAll(
    META_API_VERSION.instagramBackfill,
    `${instagramId}/media`,
    {
      fields:
        "id,caption,media_type,media_product_type,timestamp,like_count,comments_count,media_url,thumbnail_url",
      limit: "100",
    },
  );
}
