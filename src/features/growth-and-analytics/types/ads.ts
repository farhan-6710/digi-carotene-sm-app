import type { CampaignRow } from "@/features/growth-and-analytics/types/campaigns";

export type Ad = {
  adId: string;
  adsetId: string;
  campaignId: string;
  adName: string;
  status: CampaignRow["status"];
  thumbnailUrl: string | null;
  primaryText: string | null;
  headline: string | null;
};

export type AdMetricRow = {
  adId: string;
  adName: string;
  adsetId: string;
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

export type AdRow = {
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

export type GrowthAdDetailView = {
  campaignId: string;
  adsetId: string;
  adId: string;
  adName: string;
  status: CampaignRow["status"];
  thumbnailUrl: string | null;
  primaryText: string | null;
  headline: string | null;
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
  dailyRows: AdMetricRow[];
  previousAdId: string | null;
  nextAdId: string | null;
};
