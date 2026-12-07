import {
  FACEBOOK_DASHBOARD_INSIGHT_METRICS,
  META_API_VERSION,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { type MetaSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { graphGet, graphGetAll } from "@/services/growth/metaService";

/** Dashboard: media views, engagement, and new follows in one Graph request. */
export async function fetchFacebookDashboardInsights(
  pageId: string,
  accessToken: string,
  range: MetaSyncRange,
) {
  const data = (await graphGet(META_API_VERSION.facebook, `${pageId}/insights`, {
    metric: FACEBOOK_DASHBOARD_INSIGHT_METRICS,
    period: "day",
    since: range.sinceUnix,
    until: range.untilUnix,
    access_token: accessToken,
  })) as { data?: Array<{ name?: string; values?: Array<{ value?: number; end_time?: string }> }> };

  return data.data ?? [];
}

export type FbPostItem = {
  id: string;
  message?: string;
  created_time?: string;
  shares?: { count?: number };
  reactions?: { summary?: { total_count?: number } };
  comments?: { summary?: { total_count?: number } };
};

export async function fetchFacebookPosts(
  pageId: string,
  accessToken: string,
): Promise<FbPostItem[]> {
  return graphGetAll<FbPostItem>(META_API_VERSION.facebook, `${pageId}/posts`, {
    fields:
      "id,message,created_time,shares,comments.summary(total_count),reactions.summary(total_count)",
    limit: "50",
    access_token: accessToken,
  });
}

export async function fetchFacebookPostEngagement(
  postId: string,
  accessToken: string,
): Promise<{ likes: number; comments: number }> {
  try {
    const reactions = (await graphGet(META_API_VERSION.facebook, postId, {
      fields: "reactions.summary(total_count),comments.summary(total_count)",
      access_token: accessToken,
    })) as {
      reactions?: { summary?: { total_count?: number } };
      comments?: { summary?: { total_count?: number } };
    };
    return {
      likes: reactions.reactions?.summary?.total_count ?? 0,
      comments: reactions.comments?.summary?.total_count ?? 0,
    };
  } catch {
    return { likes: 0, comments: 0 };
  }
}
