import type { CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { WindowCandidate } from "@/features/growth-and-analytics/types/learningHooks";
import { learningOverlapDays } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkDates";
import {
  kpisFromMetricRows,
  totalResults,
  totalSpend,
} from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";

/** Complete windows that pass every filter, plus how many were excluded and why. */
export function collectWindowCandidates(input: {
  dates: string[];
  byDate: Map<string, CampaignMetricRow>;
  windowDays: number;
  minResults: number;
  primaryKpi: CampaignKpiKey;
  goalChange: string | null;
  learningDates: Set<string>;
  medianSpend: number;
  medianClicks: number;
}): { candidates: WindowCandidate[]; excluded: Record<string, number> } {
  const { dates, byDate, windowDays, minResults, goalChange, learningDates, medianSpend, medianClicks } = input;
  const excluded: Record<string, number> = {
    learning: 0,
    low_volume: 0,
    low_spend: 0,
    tracking: 0,
    before_goal_change: 0,
  };

  const candidates: WindowCandidate[] = [];

  for (let i = 0; i + windowDays - 1 < dates.length; i += 1) {
    const start = dates[i]!;
    const end = dates[i + windowDays - 1]!;
    const rows: CampaignMetricRow[] = [];
    let missing = false;
    for (let j = 0; j < windowDays; j += 1) {
      const row = byDate.get(dates[i + j]!);
      if (!row) {
        missing = true;
        break;
      }
      rows.push(row);
    }
    if (missing) continue;

    if (goalChange && start <= goalChange) {
      excluded.before_goal_change += 1;
      continue;
    }

    if (learningOverlapDays(start, end, learningDates) > 2) {
      excluded.learning += 1;
      continue;
    }

    const results = totalResults(rows);
    if (results < minResults) {
      excluded.low_volume += 1;
      continue;
    }

    const spend = totalSpend(rows);
    if (medianSpend > 0 && spend < 0.5 * medianSpend) {
      excluded.low_spend += 1;
      continue;
    }

    const hasTrackingIssue = rows.some(
      (row) =>
        row.conversions === 0 &&
        medianClicks > 0 &&
        row.clicks >= 3 * medianClicks,
    );
    if (hasTrackingIssue) {
      excluded.tracking += 1;
      continue;
    }

    const kpis = kpisFromMetricRows(rows);
    const primaryValue = kpis[input.primaryKpi];
    if (primaryValue === undefined || Number.isNaN(primaryValue)) continue;

    candidates.push({
      start,
      end,
      rows,
      results,
      spend,
      primaryValue,
    });
  }

  return { candidates, excluded };
}
