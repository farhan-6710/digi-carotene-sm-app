import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGet, parseMetaMetricValue } from "@/services/growth/metaService";

function parseInsightMetricValue(metrics, name) {
  const metric = metrics?.find((item) => item.name === name);
  const value = metric?.values?.[0]?.value;
  return typeof value === "number" ? value : 0;
}

export async function fetchInstagramBackfillPostInsights(mediaId) {
  async function fetchMetric(metric) {
    try {
      const data = (await graphGet(
        META_API_VERSION.instagramBackfill,
        `${mediaId}/insights`,
        {
          metric,
          period: "lifetime",
        },
      ));

      return parseInsightMetricValue(data.data, metric);
    } catch {
      return 0;
    }
  }

  // v24+ deprecated `impressions` on newer media — use `views` and store as impressions.
  // One metric per request avoids a single unsupported metric 400'ing the whole batch.
  const [reach, views, saves, shares, reposts] = await Promise.all([
    fetchMetric("reach"),
    fetchMetric("views"),
    fetchMetric("saved"),
    fetchMetric("shares"),
    fetchMetric("reposts"),
  ]);

  return { reach, impressions: views, saves, shares, reposts };
}

export async function fetchInstagramBackfillFollowerGainByDay(instagramId, range) {
  const data = (await graphGet(
    META_API_VERSION.instagramBackfill,
    `${instagramId}/insights`,
    {
      period: "day",
      since: range.sinceUnix,
      until: range.untilUnix,
      metric: "follower_count",
    },
  ));

  const metric = (data.data ?? []).find((item) => item.name === "follower_count");
  const rows = [];

  for (const point of metric?.values ?? []) {
    if (!point.end_time) continue;
    rows.push({
      date: point.end_time.slice(0, 10),
      gained: Math.round(parseMetaMetricValue(point.value)),
    });
  }

  return rows;
}
