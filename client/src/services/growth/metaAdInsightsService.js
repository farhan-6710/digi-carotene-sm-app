import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGetAll } from "@/services/growth/metaService";

export async function fetchAdCampaignStatuses(adAccountId) {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  return graphGetAll(META_API_VERSION.ads, `${id}/campaigns`, {
    fields: "id,name,status,objective",
    limit: "100",
  });
}

export const AD_INSIGHT_METRIC_FIELDS =
  "spend,impressions,reach,clicks,cpm,frequency,results,actions";

const AD_INSIGHT_FIELDS_BY_LEVEL = {
  campaign: `campaign_id,campaign_name,${AD_INSIGHT_METRIC_FIELDS}`,
  adset: `adset_id,adset_name,campaign_id,${AD_INSIGHT_METRIC_FIELDS}`,
  ad: `ad_id,ad_name,adset_id,campaign_id,${AD_INSIGHT_METRIC_FIELDS}`,
};

export async function fetchAdDailyInsights(adAccountId, range, level = "campaign") {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  const timeRange = JSON.stringify({ since: range.from, until: range.to });

  return graphGetAll(META_API_VERSION.ads, `${id}/insights`, {
    fields: AD_INSIGHT_FIELDS_BY_LEVEL[level],
    time_range: timeRange,
    time_increment: "1",
    level,
    use_unified_attribution_setting: "true",
  });
}
