import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGet, graphGetAll, parseMetaMetricValue } from "@/services/growth/metaService";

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
