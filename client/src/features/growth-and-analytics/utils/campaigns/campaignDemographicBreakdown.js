import { buildAgeGenderRows } from "@/features/growth-and-analytics/utils/campaigns/demographicAgeGenderRows";
import {
  EMPTY_METRIC,
  parseCell,
  sumMetrics,
} from "@/features/growth-and-analytics/utils/campaigns/demographicCells";
import {
  buildAgeRows,
  buildGenderRows,
  buildPlacementRows,
} from "@/features/growth-and-analytics/utils/campaigns/demographicRows";

export function buildCampaignDemographicTableView(
  breakdowns,
  primaryInsights,
  ageSummaryInsights = [],
  resultActionTypes,
) {
  const cells = primaryInsights
    .map((insight) => parseCell(insight, resultActionTypes))
    .filter((cell) => cell != null);

  const total = cells.length > 0 ? sumMetrics(cells) : EMPTY_METRIC;
  const hasAge = breakdowns.includes("age");
  const hasGender = breakdowns.includes("gender");
  const hasPlacement = breakdowns.includes("placement");

  let rows = [];
  if (hasPlacement) {
    rows = buildPlacementRows(cells);
  } else if (hasAge && hasGender) {
    const ageSummaryCells = ageSummaryInsights
      .map((insight) => parseCell(insight))
      .filter((cell) => cell != null);
    rows = buildAgeGenderRows(cells, ageSummaryCells);
  } else if (hasAge) {
    rows = buildAgeRows(cells);
  } else if (hasGender) {
    rows = buildGenderRows(cells);
  }

  return { rows, total };
}
