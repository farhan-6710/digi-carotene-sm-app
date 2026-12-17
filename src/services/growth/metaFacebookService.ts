import {
  FACEBOOK_DASHBOARD_INSIGHT_METRICS,
  META_API_VERSION,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { type MetaSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { graphGet, graphGetAll } from "@/services/growth/metaService";

/** Page calls use the Page token (`asPage`). Dashboard: media views, engagement, and new follows in one Graph request. */
export async function fetchFacebookDashboardInsights(
  pageId: string,
  range: MetaSyncRange,
) {
  const data = (await graphGet(META_API_VERSION.facebook, `${pageId}/insights`, {
    metric: FACEBOOK_DASHBOARD_INSIGHT_METRICS,
    period: "day",
    since: range.sinceUnix,
    until: range.untilUnix,
  }, true)) as { data?: Array<{ name?: string; values?: Array<{ value?: number; end_time?: string }> }> };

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
): Promise<FbPostItem[]> {
  return graphGetAll<FbPostItem>(META_API_VERSION.facebook, `${pageId}/posts`, {
    fields:
      "id,message,created_time,shares,comments.summary(total_count),reactions.summary(total_count)",
    limit: "50",
  }, true);
}
