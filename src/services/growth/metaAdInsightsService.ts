import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { type MetaSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { graphGetAll } from "@/services/growth/metaService";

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

export const AD_INSIGHT_METRIC_FIELDS =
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
