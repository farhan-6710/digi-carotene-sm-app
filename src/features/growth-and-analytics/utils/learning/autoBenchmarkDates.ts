import type { DateWindow } from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";

export function toDateOnly(isoOrDate: string): string {
  return isoOrDate.slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(start: string, end: string): number {
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${end}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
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

export function windowsOverlapDays(a: DateWindow, b: DateWindow): number {
  const start = a.start > b.start ? a.start : b.start;
  const end = a.end < b.end ? a.end : b.end;
  if (start > end) return 0;
  return daysBetween(start, end) + 1;
}
