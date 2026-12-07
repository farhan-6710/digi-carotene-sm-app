import { BENCHMARK_DEFAULT_LOOKBACK_DAYS } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import { addDays, median } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkDates";
import { totalSpend } from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";

/** Every day of the lookback, ending 3 days ago (newer days may still be incomplete). */
export function buildLookbackDates(lookbackDays: number = BENCHMARK_DEFAULT_LOOKBACK_DAYS): string[] {
  const today = new Date().toISOString().slice(0, 10);
  const latestAllowed = addDays(today, -3);
  const lookbackStart = addDays(latestAllowed, -(lookbackDays - 1));

  const dates: string[] = [];
  let cursor = lookbackStart;
  while (cursor <= latestAllowed) {
    dates.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return dates;
}

/** Median spend per full window and median daily clicks, used by the low-spend and tracking filters. */
export function windowMedians(
  dates: string[],
  byDate: Map<string, CampaignMetricRow>,
  windowDays: number,
): { medianSpend: number; medianClicks: number } {
  const completeDays = dates
    .map((d) => byDate.get(d))
    .filter((row): row is CampaignMetricRow => Boolean(row));

  const windowSpendSamples: number[] = [];
  for (let i = 0; i + windowDays - 1 < completeDays.length; i += 1) {
    const slice = completeDays.slice(i, i + windowDays);
    if (slice.length === windowDays) {
      windowSpendSamples.push(totalSpend(slice));
    }
  }
  const medianSpend = median(windowSpendSamples);

  const dailyClicks = completeDays.map((r) => r.clicks);
  const medianClicks = median(dailyClicks);
  return { medianSpend, medianClicks };
}
