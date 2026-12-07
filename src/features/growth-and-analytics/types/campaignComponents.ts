import type { GrowthAdDetailView } from "@/features/growth-and-analytics/types/ads";
import type { GrowthAdsetDetailView } from "@/features/growth-and-analytics/types/adsets";
import type {
  CampaignRow,
  GrowthCampaignDetailView,
} from "@/features/growth-and-analytics/types/campaigns";
import type {
  CampaignDemographicTableView,
  DemographicBreakdown,
} from "@/features/growth-and-analytics/types/demographics";
import type { GoogleCampaignTypeId } from "@/features/growth-and-analytics/types/googleCampaigns";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";

export type CampaignTableProps = {
  rows: CampaignRow[];
  adAccountId?: string;
  platform?: AdAccountKind;
};

export type GrowthCampaignProfileCardProps = {
  view: GrowthCampaignDetailView;
  adAccountId?: string;
  platform?: AdAccountKind;
  periodLabel?: string;
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  demographicView: CampaignDemographicTableView;
  isDemographicLoading: boolean;
};

export type GoogleCampaignTypePageProps = {
  view: GrowthCampaignDetailView;
  adAccountId?: string;
  periodLabel?: string;
};

export type CampaignDailyMetricsTableProps = {
  rows: GrowthCampaignDetailView["dailyRows"];
  currencyCode: string;
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  demographicView: CampaignDemographicTableView;
  isDemographicLoading: boolean;
  /** Meta-only age/gender/placement breakdown controls. */
  showDemographicBreakdown?: boolean;
};

export type AdsetsTableProps = {
  rows: GrowthCampaignDetailView["adsetRows"];
  campaignId: string;
  adAccountId?: string;
  currencyCode: string;
  platform?: AdAccountKind;
  /** Override default Ad set / Ad group copy (e.g. Asset groups for PMax). */
  entityLabel?: { plural: string; singular: string };
};

export type AdsTableProps = {
  rows: GrowthAdsetDetailView["adRows"];
  campaignId: string;
  adsetId: string;
  adAccountId?: string;
  currencyCode: string;
  platform?: AdAccountKind;
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  demographicView: CampaignDemographicTableView;
  isDemographicLoading: boolean;
  showDemographicBreakdown?: boolean;
};

export type GrowthAdsetProfileCardProps = {
  view: GrowthAdsetDetailView;
  adAccountId?: string;
  platform?: AdAccountKind;
  periodLabel?: string;
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  demographicView: CampaignDemographicTableView;
  isDemographicLoading: boolean;
};

export type GrowthAdProfileCardProps = {
  view: GrowthAdDetailView;
  platform?: AdAccountKind;
  periodLabel?: string;
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  demographicView: CampaignDemographicTableView;
  isDemographicLoading: boolean;
};

export type AdDailyMetricsTableProps = {
  rows: GrowthAdDetailView["dailyRows"];
  currencyCode: string;
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  demographicView: CampaignDemographicTableView;
  isDemographicLoading: boolean;
  showDemographicBreakdown?: boolean;
};

export type GoogleCampaignDailyMetricsTableProps = {
  rows: GrowthCampaignDetailView["dailyRows"];
  currencyCode: string;
  typeId: GoogleCampaignTypeId;
};

export type GoogleCampaignTypeShellProps = GoogleCampaignTypePageProps & {
  typeId: GoogleCampaignTypeId;
};

export type CampaignTableKpiCellsProps = {
  row: CampaignRow;
};
