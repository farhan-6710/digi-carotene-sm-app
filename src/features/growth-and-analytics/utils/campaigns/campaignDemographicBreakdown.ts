import type {
  CampaignDemographicRow,
  CampaignDemographicTableView,
  DemographicBreakdown,
} from "@/features/growth-and-analytics/types/demographics";
import { buildAgeGenderRows } from "@/features/growth-and-analytics/utils/campaigns/demographicAgeGenderRows";
import {
  EMPTY_METRIC,
  parseCell,
  sumMetrics,
} from "@/features/growth-and-analytics/utils/campaigns/demographicCells";
import type { DemographicCell } from "@/features/growth-and-analytics/utils/campaigns/demographicCells";
import {
  buildAgeRows,
  buildGenderRows,
  buildPlacementRows,
} from "@/features/growth-and-analytics/utils/campaigns/demographicRows";
import type { AdDemographicInsight } from "@/services/growth/metaAdBreakdownService";

export function buildCampaignDemographicTableView(
  breakdowns: DemographicBreakdown[],
  primaryInsights: AdDemographicInsight[],
  ageSummaryInsights: AdDemographicInsight[] = [],
  resultActionTypes?: Set<string>,
): CampaignDemographicTableView {
  const cells = primaryInsights
    .map((insight) => parseCell(insight, resultActionTypes))
    .filter((cell): cell is DemographicCell => cell != null);

  const total = cells.length > 0 ? sumMetrics(cells) : EMPTY_METRIC;
  const hasAge = breakdowns.includes("age");
  const hasGender = breakdowns.includes("gender");
  const hasPlacement = breakdowns.includes("placement");

  let rows: CampaignDemographicRow[] = [];
  if (hasPlacement) {
    rows = buildPlacementRows(cells);
  } else if (hasAge && hasGender) {
    const ageSummaryCells = ageSummaryInsights
      .map((insight) => parseCell(insight))
      .filter((cell): cell is DemographicCell => cell != null);
    rows = buildAgeGenderRows(cells, ageSummaryCells);
  } else if (hasAge) {
    rows = buildAgeRows(cells);
  } else if (hasGender) {
    rows = buildGenderRows(cells);
  }

  return { rows, total };
}
