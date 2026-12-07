import type { MetaDailyMetricColumnId } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignDetailLayout";
import type { CampaignMetricCellsMetric } from "@/features/growth-and-analytics/types/metricTableComponents";
import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";

/** Display text for one Meta daily-metrics column; CTR is derived from clicks / impressions. */
export function formatMetaDailyCell(
  metrics: CampaignMetricCellsMetric,
  columnId: MetaDailyMetricColumnId,
  currencyCode: string,
): string {
  const ctr = metrics.impressions
    ? Number(((metrics.clicks / metrics.impressions) * 100).toFixed(2))
    : 0;

  if (columnId === "spend") return formatCurrency(metrics.spend, currencyCode);
  if (columnId === "impressions") return formatCompact(metrics.impressions);
  if (columnId === "reach") return formatCompact(metrics.reach);
  if (columnId === "clicks") return formatCompact(metrics.clicks);
  if (columnId === "ctr") return formatPercent(ctr);
  if (columnId === "cpm") return formatCpm(metrics.cpm, currencyCode);
  if (columnId === "frequency") return formatFrequency(metrics.frequency);
  return formatCompact(metrics.conversions);
}
