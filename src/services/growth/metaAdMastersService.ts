import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { graphGetAll } from "@/services/growth/metaService";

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
