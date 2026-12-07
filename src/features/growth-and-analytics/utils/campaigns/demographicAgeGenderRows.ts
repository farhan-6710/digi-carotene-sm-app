import { CAMPAIGN_DEMOGRAPHIC_AGE_SUMMARY_GENDER } from "@/features/growth-and-analytics/constants/campaigns/campaignDemographicBreakdown";
import type { CampaignDemographicRow } from "@/features/growth-and-analytics/types/demographics";
import {
  formatGenderLabel,
  sortAges,
  sortGenders,
  sumMetrics,
} from "@/features/growth-and-analytics/utils/campaigns/demographicCells";
import type { DemographicCell } from "@/features/growth-and-analytics/utils/campaigns/demographicCells";

export function buildAgeGenderRows(
  cells: DemographicCell[],
  ageSummaryCells: DemographicCell[],
): CampaignDemographicRow[] {
  const ageSummaryByAge = new Map<string, DemographicCell>();
  for (const cell of ageSummaryCells) {
    if (cell.age) ageSummaryByAge.set(cell.age, cell);
  }

  const genderByAge = new Map<string, Map<string, DemographicCell>>();
  const allAges = new Set<string>();
  for (const cell of cells) {
    if (!cell.age || !cell.gender) continue;
    allAges.add(cell.age);
    const bucket = genderByAge.get(cell.age) ?? new Map<string, DemographicCell>();
    bucket.set(cell.gender, cell);
    genderByAge.set(cell.age, bucket);
  }
  for (const age of ageSummaryByAge.keys()) allAges.add(age);

  const rows: CampaignDemographicRow[] = [];

  for (const age of sortAges([...allAges])) {
    const genderCells = genderByAge.get(age);
    const summaryCell =
      ageSummaryByAge.get(age) ??
      (genderCells
        ? {
            age,
            gender: null,
            placement: null,
            metrics: sumMetrics([...genderCells.values()]),
          }
        : null);

    if (summaryCell) {
      rows.push({
        id: `${age}-all`,
        age,
        gender: CAMPAIGN_DEMOGRAPHIC_AGE_SUMMARY_GENDER,
        placement: null,
        metrics: summaryCell.metrics,
        isAgeSummary: true,
      });
    }

    for (const gender of sortGenders([...(genderCells?.keys() ?? [])])) {
      const cell = genderCells?.get(gender);
      if (!cell) continue;
      rows.push({
        id: `${age}-${gender}`,
        age: null,
        gender: formatGenderLabel(gender),
        placement: null,
        metrics: cell.metrics,
        isAgeSummary: false,
      });
    }
  }

  return rows;
}
