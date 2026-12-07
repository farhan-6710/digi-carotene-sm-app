import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import {
  getFollowerInsightRange,
  type MetaSyncRange,
} from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { graphGet, parseMetaMetricValue } from "@/services/growth/metaService";
import type { IgInsightMetric } from "@/services/growth/metaService";

async function fetchInstagramInsightMetrics(
  accountId: string,
  accessToken: string,
  range: MetaSyncRange,
  metric: string,
  extraParams: Record<string, string> = {},
): Promise<IgInsightMetric[]> {
  const data = (await graphGet(META_API_VERSION.instagram, `${accountId}/insights`, {
    period: "day",
    since: range.sinceUnix,
    until: range.untilUnix,
    metric,
    access_token: accessToken,
    ...extraParams,
  })) as { data?: IgInsightMetric[] };

  return data.data ?? [];
}

export async function fetchInstagramInteractionTotals(
  accountId: string,
  accessToken: string,
  range: MetaSyncRange,
): Promise<Record<"likes" | "comments" | "shares" | "reposts", number>> {
  const metrics = ["likes", "comments", "shares", "reposts"] as const;
  const data = (await graphGet(META_API_VERSION.instagram, `${accountId}/insights`, {
    period: "day",
    since: range.sinceUnix,
    until: range.untilUnix,
    metric: metrics.join(","),
    metric_type: "total_value",
    access_token: accessToken,
  })) as { data?: IgInsightMetric[] };

  const totals = {
    likes: 0,
    comments: 0,
    shares: 0,
    reposts: 0,
  };

  for (const metric of data.data ?? []) {
    const name = metric.name;
    if (!name || !(name in totals)) continue;
    totals[name as keyof typeof totals] = parseMetaMetricValue(metric.total_value?.value);
  }

  return totals;
}

/** Dashboard: reach always; follower_count only inside Meta's 30-day window. */
export async function fetchInstagramDashboardInsights(
  accountId: string,
  accessToken: string,
  range: MetaSyncRange,
): Promise<IgInsightMetric[]> {
  const followerRange = getFollowerInsightRange(range);

  const interactionMetrics = ["likes", "comments", "shares", "saves", "reposts"] as const;
  const rangeTotalMetrics = ["views"] as const;
  const requests: Promise<IgInsightMetric[]>[] = [
    fetchInstagramInsightMetrics(accountId, accessToken, range, "reach"),
    ...interactionMetrics.map((metric) =>
      fetchInstagramInsightMetrics(accountId, accessToken, range, metric, {
        metric_type: "total_value",
      }).catch(() => [] as IgInsightMetric[]),
    ),
    ...rangeTotalMetrics.map((metric) =>
      fetchInstagramInsightMetrics(accountId, accessToken, range, metric, {
        metric_type: "total_value",
      }).catch(() => [] as IgInsightMetric[]),
    ),
  ];

  if (followerRange) {
    requests.push(
      fetchInstagramInsightMetrics(
        accountId,
        accessToken,
        followerRange,
        "follower_count",
      ),
    );
  }

  const results = await Promise.all(requests);
  return results.flat();
}
