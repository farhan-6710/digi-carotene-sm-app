import type { AdMetricRow } from "@/features/growth-and-analytics/types/ads";
import type { AdsetMetricRow } from "@/features/growth-and-analytics/types/adsets";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";

function isDateInRange(date: string, range: GrowthDateRange): boolean {
  if (!range.from && !range.to) {
    return true;
  }

  if (range.from && date < range.from) {
    return false;
  }

  if (range.to && date > range.to) {
    return false;
  }

  return true;
}

export function filterCampaignMetricsByRange(
  rows: CampaignMetricRow[],
  range: GrowthDateRange,
): CampaignMetricRow[] {
  return rows.filter((row) => isDateInRange(row.date, range));
}

export function filterAdsetMetricsByRange(
  rows: AdsetMetricRow[],
  range: GrowthDateRange,
): AdsetMetricRow[] {
  return rows.filter((row) => isDateInRange(row.date, range));
}

export function filterAdMetricsByRange(
  rows: AdMetricRow[],
  range: GrowthDateRange,
): AdMetricRow[] {
  return rows.filter((row) => isDateInRange(row.date, range));
}
