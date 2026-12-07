import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";

export function toDateOnly(isoOrDate: string): string {
  return isoOrDate.slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2;
  }
  return sorted[mid]!;
}

export function learningOverlapDays(
  start: string,
  end: string,
  learningDates: Set<string>,
): number {
  if (learningDates.size === 0) return 0;
  let count = 0;
  let cursor = start;
  while (cursor <= end) {
    if (learningDates.has(cursor)) count += 1;
    cursor = addDays(cursor, 1);
  }
  return count;
}

export function countDaysOfData(dailyRows: CampaignMetricRow[]): number {
  const dates = new Set(dailyRows.map((r) => toDateOnly(r.date)));
  return dates.size;
}
