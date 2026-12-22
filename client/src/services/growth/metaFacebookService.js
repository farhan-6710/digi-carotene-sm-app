import {
  FACEBOOK_DASHBOARD_INSIGHT_METRICS,
  META_API_VERSION,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGet, graphGetAll } from "@/services/growth/metaService";

/** Page calls use the Page token (`asPage`). Dashboard: media views, engagement, and new follows in one Graph request. */
export async function fetchFacebookDashboardInsights(pageId, range) {
  const data = (await graphGet(META_API_VERSION.facebook, `${pageId}/insights`, {
    metric: FACEBOOK_DASHBOARD_INSIGHT_METRICS,
    period: "day",
    since: range.sinceUnix,
    until: range.untilUnix,
  }, true));

  return data.data ?? [];
}

export async function fetchFacebookPosts(pageId) {
  return graphGetAll(META_API_VERSION.facebook, `${pageId}/posts`, {
    fields:
      "id,message,created_time,shares,comments.summary(total_count),reactions.summary(total_count)",
    limit: "50",
  }, true);
}
