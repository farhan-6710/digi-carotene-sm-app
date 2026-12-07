import { addDays, differenceInCalendarDays } from "date-fns";

import { SPEND_TREND_DAILY_MAX_DAYS } from "@/features/growth-and-analytics/constants/shared/spendTrend";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { SpendPoint, SpendTrend } from "@/features/growth-and-analytics/types/types";
import { dayLabel, monthLabel } from "@/features/growth-and-analytics/utils/shared/formatters";
import { parseUrlDateParam, serializeUrlDate } from "@/shared/utils/urlDateParams";

export function buildSpendTrend(rows: CampaignMetricRow[]): SpendTrend {
  const byDate = new Map<string, { spend: number; conversions: number }>();

  for (const row of rows) {
    const current = byDate.get(row.date) ?? { spend: 0, conversions: 0 };
    current.spend += row.spend;
    current.conversions += row.conversions;
    byDate.set(row.date, current);
  }

  const sortedDates = [...byDate.keys()].sort();
  if (sortedDates.length === 0) {
    return { points: [], granularity: "day" };
  }

  const fromDate = parseUrlDateParam(sortedDates[0]!)!;
  const toDate = parseUrlDateParam(sortedDates[sortedDates.length - 1]!)!;
  const spanDays = differenceInCalendarDays(toDate, fromDate) + 1;
  const useDaily = spanDays <= SPEND_TREND_DAILY_MAX_DAYS;

  if (useDaily) {
    const points: SpendPoint[] = [];
    let current = fromDate;

    while (current <= toDate) {
      const date = serializeUrlDate(current);
      const totals = byDate.get(date) ?? { spend: 0, conversions: 0 };
      points.push({
        date,
        label: dayLabel(date),
        spend: totals.spend,
        conversions: totals.conversions,
      });
      current = addDays(current, 1);
    }

    return { points, granularity: "day" };
  }

  const byMonth = new Map<
    string,
    { label: string; spend: number; conversions: number }
  >();

  for (const date of sortedDates) {
    const monthKey = date.slice(0, 7);
    const totals = byDate.get(date)!;
    const current = byMonth.get(monthKey) ?? {
      label: monthLabel(date),
      spend: 0,
      conversions: 0,
    };
    current.spend += totals.spend;
    current.conversions += totals.conversions;
    byMonth.set(monthKey, current);
  }

  const points = [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, totals]) => ({
      date: `${monthKey}-01`,
      label: totals.label,
      spend: totals.spend,
      conversions: totals.conversions,
    }));

  return { points, granularity: "month" };
}

export function spendTrendChartTitle(granularity: SpendTrend["granularity"]): string {
  return granularity === "day"
    ? "Daily Spend vs Conversions"
    : "Monthly Spend vs Conversions";
}
