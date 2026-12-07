import type { AdsetMetricRow } from "@/features/growth-and-analytics/types/adsets";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";

export type CampaignDetailMetadata = {
  dailyRows: CampaignMetricRow[];
  adsetMetricRows: AdsetMetricRow[];
};
