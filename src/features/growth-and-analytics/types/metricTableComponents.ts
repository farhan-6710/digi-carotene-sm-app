import type { MetaDailyMetricColumnId } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignDetailLayout";
import type {
  CampaignDemographicMetric,
  CampaignDemographicRow,
  DemographicBreakdown,
} from "@/features/growth-and-analytics/types/demographics";

export type CampaignMetricCellsMetric = CampaignDemographicMetric;

export type DailyMetricsBreakdownSelectProps = {
  value: DemographicBreakdown[];
  onChange: (breakdowns: DemographicBreakdown[]) => void;
  emptyLabel?: string;
};

export type BreakdownTableMode = {
  hasAge: boolean;
  hasGender: boolean;
  hasPlacement: boolean;
  isBreakdown: boolean;
  isTwoDimensional: boolean;
  leadingColumns: { label: string }[];
  breakdownTitle: string;
};

export type DemographicLeadingCellsProps = {
  row: CampaignDemographicRow;
  mode: BreakdownTableMode;
};

export type MetaDailyMetricCellsProps = {
  metrics: CampaignMetricCellsMetric;
  currencyCode: string;
  columnIds: MetaDailyMetricColumnId[];
};

export type AdMetricCellsProps = {
  metrics: CampaignMetricCellsMetric;
  currencyCode: string;
};

export type MetaDailyTableOptionsProps = {
  selectedColumnIds: MetaDailyMetricColumnId[];
  onColumnIdsChange: (ids: string[]) => void;
  metricOptions: { value: string; label: string }[];
  breakdowns: DemographicBreakdown[];
  onBreakdownsChange: (breakdowns: DemographicBreakdown[]) => void;
  showDemographicBreakdown: boolean;
};
