import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import { addDays } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkDates";

export function latestOnOrBeforeToday(rows: CampaignMetricRow[]): string | null {
  const today = new Date().toISOString().slice(0, 10);
  let latest: string | null = null;
  for (const row of rows) {
    const date = row.date.slice(0, 10);
    if (date > today) continue;
    if (!latest || date > latest) latest = date;
  }
  return latest;
}

/** Last N days ending on this entity's newest stored day, not on today. */
export function filterRowsByRange(
  rows: CampaignMetricRow[],
  rangeDays: number,
): { rows: CampaignMetricRow[]; end: string | null } {
  const end = latestOnOrBeforeToday(rows);
  if (!end) return { rows: [], end: null };
  const fromStr = rangeDays > 0 ? addDays(end, -(rangeDays - 1)) : "0000-01-01";
  return {
    end,
    rows: rows.filter((row) => {
      const date = row.date.slice(0, 10);
      return date >= fromStr && date <= end;
    }),
  };
}

export function formatDay(iso: string): string {
  const [year, month, day] = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const label = `${Number(day)} ${months[Number(month) - 1] ?? month}`;
  const thisYear = new Date().toISOString().slice(0, 4);
  return year === thisYear ? label : `${label} ${year}`;
}

export function rangeNote(end: string | null): string {
  const lead = "Select a KPI card to change the chart.";
  const tail = "The benchmark stays on the full history.";
  if (!end || end >= addDays(new Date().toISOString().slice(0, 10), -1)) {
    return `${lead} The range changes current numbers only. ${tail}`;
  }
  return `${lead} Ranges count back from ${formatDay(end)}, the last day with results. ${tail}`;
}
