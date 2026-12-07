import {
  FACEBOOK_DASHBOARD_INSIGHT_METRICS,
  META_ACCOUNT_FIELDS,
  META_API_VERSION,
  META_GRAPH_BASE_URL,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import {
  getFollowerInsightRange,
  getMetaSyncRange,
  mapIgMediaType,
  type MetaSyncRange,
} from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";
import type {
  GrowthPlatform,
  MetaAdInfo,
  MetaOrganicInfo,
} from "@/features/growth-and-analytics/types/types";
import { formatMetaApiError } from "@/features/growth-and-analytics/utils/meta/metaApiErrors";
import { BRAND } from "@/shared/constants/brand";

type GraphList<T> = { data?: T[]; paging?: { next?: string } };

async function graphGet(
  version: string,
  path: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>> {
  const url = new URL(`${META_GRAPH_BASE_URL}/${version}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let json: Record<string, unknown>;
  try {
    const response = await fetch(url.toString());
    json = (await response.json()) as Record<string, unknown>;
  } catch {
    throw new Error("Could not reach Meta. Check your connection and try again.");
  }

  const error = json.error as
    | {
        message?: string;
        type?: string;
        code?: number;
        error_subcode?: number;
        error_user_title?: string;
        error_user_msg?: string;
      }
    | undefined;
  if (error) {
    throw new Error(formatMetaApiError(error));
  }

  return json;
}

async function graphGetAll<T>(
  version: string,
  path: string,
  params: Record<string, string>,
): Promise<T[]> {
  const first = (await graphGet(version, path, params)) as GraphList<T>;
  const items = [...(first.data ?? [])];
  let next = first.paging?.next;

  while (next) {
    const response = await fetch(next);
    const page = (await response.json()) as GraphList<T>;
    items.push(...(page.data ?? []));
    next = page.paging?.next;
  }

  return items;
}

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

type IgInsightMetric = {
  name?: string;
  values?: Array<{ value?: number | { value?: number }; end_time?: string }>;
  total_value?: { value?: number };
};

function parseMetaMetricValue(value?: number | { value?: number }): number {
  if (typeof value === "number") return value;
  if (typeof value?.value === "number") return value.value;
  return 0;
}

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

export type IgMediaItem = {
  id: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
  shares_count?: number;
  reposts_count?: number;
  insights?: {
    data?: Array<{ name?: string; values?: Array<{ value?: number }> }>;
  };
};

export type IgMediaInsightValues = {
  reach: number;
  views: number;
  saved: number;
  shares: number;
  reposts: number;
};

export function parseIgMediaInsightBlock(
  insights?: IgMediaItem["insights"],
): IgMediaInsightValues {
  const values: Record<string, number> = {};
  for (const metric of insights?.data ?? []) {
    values[metric.name ?? ""] = parseMetaMetricValue(metric.values?.[0]?.value);
  }
  return {
    reach: values.reach ?? 0,
    views: values.views ?? 0,
    saved: values.saved ?? 0,
    shares: values.shares ?? 0,
    reposts: values.reposts ?? 0,
  };
}

export function mergeIgMediaInsightValues(
  insights: IgMediaInsightValues,
  item: Pick<IgMediaItem, "shares_count" | "reposts_count">,
): IgMediaInsightValues {
  return {
    ...insights,
    shares: insights.shares || item.shares_count || 0,
    reposts: insights.reposts || item.reposts_count || 0,
  };
}

export async function fetchInstagramMedia(
  accountId: string,
  accessToken: string,
): Promise<IgMediaItem[]> {
  return graphGetAll<IgMediaItem>(META_API_VERSION.instagram, `${accountId}/media`, {
    fields:
      "id,caption,media_type,media_product_type,timestamp,like_count,comments_count,shares_count,reposts_count,insights.metric(views,reach,saved,shares,reposts)",
    limit: "50",
    access_token: accessToken,
  });
}

export async function fetchInstagramMediaInsights(
  mediaId: string,
  accessToken: string,
): Promise<IgMediaInsightValues> {
  try {
    const data = (await graphGet(
      META_API_VERSION.instagram,
      `${mediaId}/insights`,
      {
        metric: "views,reach,saved,shares,reposts",
        period: "lifetime",
        access_token: accessToken,
      },
    )) as { data?: Array<{ name?: string; values?: Array<{ value?: number }> }> };

    return parseIgMediaInsightBlock({ data: data.data });
  } catch {
    return { reach: 0, views: 0, saved: 0, shares: 0, reposts: 0 };
  }
}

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

export type AdCampaignStatus = {
  id: string;
  name: string;
  status?: string;
  objective?: string;
};

export async function fetchAdCampaignStatuses(
  adAccountId: string,
  accessToken: string,
): Promise<AdCampaignStatus[]> {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  return graphGetAll<AdCampaignStatus>(META_API_VERSION.ads, `${id}/campaigns`, {
    fields: "id,name,status,objective",
    limit: "100",
    access_token: accessToken,
  });
}

export type AdDailyInsight = {
  campaign_id?: string;
  campaign_name?: string;
  date_start?: string;
  spend?: string;
  impressions?: string;
  reach?: string;
  clicks?: string;
  cpm?: string;
  frequency?: string;
  results?: Array<{
    action_type?: string;
    value?: string;
    indicator?: string;
    values?: Array<{ value?: string | number }>;
  }>;
  actions?: Array<{ action_type?: string; value?: string }>;
};

const AD_INSIGHT_METRIC_FIELDS =
  "spend,impressions,reach,clicks,cpm,frequency,results,actions";

const AD_INSIGHT_FIELDS_BY_LEVEL = {
  campaign: `campaign_id,campaign_name,${AD_INSIGHT_METRIC_FIELDS}`,
  adset: `adset_id,adset_name,campaign_id,${AD_INSIGHT_METRIC_FIELDS}`,
  ad: `ad_id,ad_name,adset_id,campaign_id,${AD_INSIGHT_METRIC_FIELDS}`,
} as const;

export type AdInsightLevel = keyof typeof AD_INSIGHT_FIELDS_BY_LEVEL;

export type AdHierarchyInsight = AdDailyInsight & {
  adset_id?: string;
  adset_name?: string;
  ad_id?: string;
  ad_name?: string;
};

export async function fetchAdDailyInsights(
  adAccountId: string,
  accessToken: string,
  range: MetaSyncRange,
  level: AdInsightLevel = "campaign",
): Promise<AdHierarchyInsight[]> {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  const timeRange = JSON.stringify({ since: range.from, until: range.to });

  return graphGetAll<AdHierarchyInsight>(META_API_VERSION.ads, `${id}/insights`, {
    fields: AD_INSIGHT_FIELDS_BY_LEVEL[level],
    time_range: timeRange,
    time_increment: "1",
    level,
    use_unified_attribution_setting: "true",
    access_token: accessToken,
  });
}

export type AdDemographicInsight = AdDailyInsight & {
  age?: string;
  gender?: string;
  platform_position?: string;
  publisher_platform?: string;
};

export type AdBreakdownScope = {
  level: "campaign" | "adset" | "ad";
  id: string;
};

export async function fetchAdBreakdownInsights(
  adAccountId: string,
  accessToken: string,
  range: Pick<MetaSyncRange, "from" | "to">,
  scope: AdBreakdownScope,
  breakdowns: string,
): Promise<AdDemographicInsight[]> {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  const timeRange = JSON.stringify({ since: range.from, until: range.to });
  const filtering = JSON.stringify([
    { field: `${scope.level}.id`, operator: "IN", value: [scope.id] },
  ]);

  // Meta (#100): the `results` field applies an internal action_type breakdown
  // that placement breakdowns reject, so for placement we drop `results` (and
  // the unified attribution flag) but keep `actions` — conversions fall back to
  // it in parseInsightConversions.
  const isDeliveryPlacement =
    breakdowns.includes("platform_position") ||
    breakdowns.includes("publisher_platform");

  const params: Record<string, string> = {
    fields: isDeliveryPlacement
      ? "spend,impressions,reach,clicks,cpm,frequency,actions"
      : AD_INSIGHT_METRIC_FIELDS,
    time_range: timeRange,
    level: scope.level,
    filtering,
    access_token: accessToken,
  };

  // An empty breakdown fetches scope-level totals (used to read the true
  // "Results" action type so placement conversions reconcile).
  if (breakdowns) {
    params.breakdowns = breakdowns;
  }

  if (!isDeliveryPlacement) {
    params.use_unified_attribution_setting = "true";
  }

  return graphGetAll<AdDemographicInsight>(
    META_API_VERSION.ads,
    `${id}/insights`,
    params,
  );
}

export type MetaAdset = {
  id: string;
  name: string;
  campaign_id?: string;
  status?: string;
  optimization_goal?: string;
  targeting?: Record<string, unknown>;
  publisher_platforms?: string[];
  facebook_positions?: string[];
  instagram_positions?: string[];
};

export async function fetchAdsetMasters(
  adAccountId: string,
  accessToken: string,
): Promise<MetaAdset[]> {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  return graphGetAll<MetaAdset>(META_API_VERSION.ads, `${id}/adsets`, {
    fields:
      "id,name,campaign_id,status,optimization_goal,targeting,publisher_platforms,facebook_positions,instagram_positions",
    limit: "100",
    access_token: accessToken,
  });
}

export type MetaAd = {
  id: string;
  name: string;
  adset_id?: string;
  campaign_id?: string;
  status?: string;
  creative?: {
    thumbnail_url?: string;
    body?: string;
    title?: string;
  };
};

export async function fetchAdMasters(
  adAccountId: string,
  accessToken: string,
): Promise<MetaAd[]> {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  return graphGetAll<MetaAd>(META_API_VERSION.ads, `${id}/ads`, {
    fields:
      "id,name,adset_id,campaign_id,status,creative{thumbnail_url,body,title}",
    limit: "100",
    access_token: accessToken,
  });
}

export function getDefaultSyncRange(): MetaSyncRange {
  return getMetaSyncRange();
}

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

function parseInsightMetricValue(
  metrics: Array<{ name?: string; values?: Array<{ value?: number }> }> | undefined,
  name: string,
): number {
  const metric = metrics?.find((item) => item.name === name);
  const value = metric?.values?.[0]?.value;
  return typeof value === "number" ? value : 0;
}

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

export async function fetchInstagramBackfillPostInsights(
  mediaId: string,
  accessToken: string,
): Promise<{ reach: number; impressions: number; saves: number; shares: number; reposts: number }> {
  async function fetchMetric(metric: string): Promise<number> {
    try {
      const data = (await graphGet(
        META_API_VERSION.instagramBackfill,
        `${mediaId}/insights`,
        {
          metric,
          period: "lifetime",
          access_token: accessToken,
        },
      )) as { data?: Array<{ name?: string; values?: Array<{ value?: number }> }> };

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

export async function fetchInstagramBackfillFollowerGainByDay(
  instagramId: string,
  accessToken: string,
  range: MetaSyncRange,
): Promise<Array<{ date: string; gained: number }>> {
  const data = (await graphGet(
    META_API_VERSION.instagramBackfill,
    `${instagramId}/insights`,
    {
      period: "day",
      since: range.sinceUnix,
      until: range.untilUnix,
      metric: "follower_count",
      access_token: accessToken,
    },
  )) as { data?: IgInsightMetric[] };

  const metric = (data.data ?? []).find((item) => item.name === "follower_count");
  const rows: Array<{ date: string; gained: number }> = [];

  for (const point of metric?.values ?? []) {
    if (!point.end_time) continue;
    rows.push({
      date: point.end_time.slice(0, 10),
      gained: Math.round(parseMetaMetricValue(point.value)),
    });
  }

  return rows;
}

export { mapIgMediaType };
