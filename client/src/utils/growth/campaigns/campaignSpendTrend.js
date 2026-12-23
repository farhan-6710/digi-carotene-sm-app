import { addDays, differenceInCalendarDays } from "date-fns";

import { SPEND_TREND_DAILY_MAX_DAYS } from "@/constants/growth/shared/spendTrend";
import { dayLabel, monthLabel } from "@/utils/growth/shared/formatters";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// The spend and conversions for the chart: per day for a short period, else per month
export function buildSpendTrend(rows) {
  const byDate = new Map();

  for (const row of rows) {
    const current = byDate.get(row.metric_date) ?? { spend: 0, conversions: 0 };
    current.spend += row.spend;
    current.conversions += row.conversions;
    byDate.set(row.metric_date, current);
  }

  const sortedDates = [...byDate.keys()].sort();
  if (sortedDates.length === 0) {
    return { points: [], granularity: "day" };
  }

  const fromDate = parseUrlDateParam(sortedDates[0]);
  const toDate = parseUrlDateParam(sortedDates[sortedDates.length - 1]);
  const spanDays = differenceInCalendarDays(toDate, fromDate) + 1;
  const useDaily = spanDays <= SPEND_TREND_DAILY_MAX_DAYS;

  if (useDaily) {
    const points = [];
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

  const byMonth = new Map();

  for (const date of sortedDates) {
    const monthKey = date.slice(0, 7);
    const totals = byDate.get(date);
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

export function spendTrendChartTitle(granularity) {
  return granularity === "day"
    ? "Daily Spend vs Conversions"
    : "Monthly Spend vs Conversions";
}

// Evenly spaced axis labels so every data point stays hoverable via the tooltip
export function pickChartAxisTicks(labels, maxTicks) {
  if (labels.length === 0) return [];
  if (labels.length <= maxTicks) return labels;

  const lastIndex = labels.length - 1;
  const step = lastIndex / (maxTicks - 1);
  const picked = new Set();

  for (let i = 0; i < maxTicks; i += 1) {
    picked.add(Math.round(i * step));
  }
  picked.add(0);
  picked.add(lastIndex);

  return [...picked]
    .sort((a, b) => a - b)
    .map((index) => labels[index]);
}

// How many dates fit under the chart
export function getSpendTrendMaxAxisTicks(chartWidth) {
  if (chartWidth < 400) return 5;
  if (chartWidth < 640) return 7;
  if (chartWidth < 1024) return 9;
  return 12;
}
