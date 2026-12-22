import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGetAll } from "@/services/growth/metaService";

export async function fetchAdsetMasters(adAccountId) {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  return graphGetAll(META_API_VERSION.ads, `${id}/adsets`, {
    fields:
      "id,name,campaign_id,status,optimization_goal,targeting,publisher_platforms,facebook_positions,instagram_positions",
    limit: "100",
  });
}

export async function fetchAdMasters(adAccountId) {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  return graphGetAll(META_API_VERSION.ads, `${id}/ads`, {
    fields:
      "id,name,adset_id,campaign_id,status,creative{thumbnail_url,body,title}",
    limit: "100",
  });
}
