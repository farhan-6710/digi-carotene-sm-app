import type { CampaignDemographicRow } from "@/features/growth-and-analytics/types/demographics";
import {
  formatGenderLabel,
  formatPlacementLabel,
  sortAges,
  sortGenders,
  sumMetrics,
} from "@/features/growth-and-analytics/utils/campaigns/demographicCells";
import type { DemographicCell } from "@/features/growth-and-analytics/utils/campaigns/demographicCells";

export function buildAgeRows(cells: DemographicCell[]): CampaignDemographicRow[] {
  const byAge = new Map<string, DemographicCell[]>();
  for (const cell of cells) {
    const age = cell.age ?? "unknown";
    byAge.set(age, [...(byAge.get(age) ?? []), cell]);
  }

  return sortAges([...byAge.keys()]).map((age) => ({
    id: `age-${age}`,
    age,
    gender: null,
    placement: null,
    metrics: sumMetrics(byAge.get(age) ?? []),
    isAgeSummary: false,
  }));
}

export function buildGenderRows(cells: DemographicCell[]): CampaignDemographicRow[] {
  const byGender = new Map<string, DemographicCell[]>();
  for (const cell of cells) {
    const gender = cell.gender ?? "unknown";
    byGender.set(gender, [...(byGender.get(gender) ?? []), cell]);
  }

  return sortGenders([...byGender.keys()]).map((gender) => ({
    id: `gender-${gender}`,
    age: null,
    gender: formatGenderLabel(gender),
    placement: null,
    metrics: sumMetrics(byGender.get(gender) ?? []),
    isAgeSummary: false,
  }));
}

export function buildPlacementRows(cells: DemographicCell[]): CampaignDemographicRow[] {
  const byPlacement = new Map<string, DemographicCell[]>();
  for (const cell of cells) {
    const placement = cell.placement ?? "unknown";
    byPlacement.set(placement, [...(byPlacement.get(placement) ?? []), cell]);
  }

  return [...byPlacement.entries()]
    .map(([placement, group]) => ({
      id: `placement-${placement}`,
      age: null,
      gender: null,
      placement: formatPlacementLabel(placement),
      metrics: sumMetrics(group),
      isAgeSummary: false,
    }))
    .sort((a, b) => b.metrics.impressions - a.metrics.impressions);
}
