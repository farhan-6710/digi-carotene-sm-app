import type { AdRow } from "@/features/growth-and-analytics/types/ads";
import type { CampaignRow } from "@/features/growth-and-analytics/types/campaigns";

export type Adset = {
  adsetId: string;
  campaignId: string;
  adsetName: string;
  status: CampaignRow["status"];
  performanceGoal: string | null;
  locationSummary: string | null;
  ageSummary: string | null;
  customTargetingSummary: string | null;
  detailedTargetingSummary: string | null;
  placementsSummary: string | null;
};

export type AdsetMetricRow = {
  adsetId: string;
  adsetName: string;
  campaignId: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  cpm: number;
  frequency: number;
  conversions: number;
  date: string;
};

export type AdsetRow = {
  id: string;
  name: string;
  status: CampaignRow["status"];
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpm: number;
  frequency: number;
  conversions: number;
};

export type GrowthAdsetDetailView = {
  campaignId: string;
  adsetId: string;
  adsetName: string;
  status: CampaignRow["status"];
  performanceGoal: string | null;
  locationSummary: string | null;
  ageSummary: string | null;
  customTargetingSummary: string | null;
  detailedTargetingSummary: string | null;
  placementsSummary: string | null;
  adAccountName: string;
  currencyCode: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpm: number;
  frequency: number;
  conversions: number;
  adRows: AdRow[];
  previousAdsetId: string | null;
  nextAdsetId: string | null;
};
