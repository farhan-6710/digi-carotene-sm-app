import type { DateWindow } from "@/features/growth-and-analytics/types/benchmarks";

/** Postgres daterange text (end exclusive) -> inclusive window. */
export function parseWindow(raw: string): DateWindow | null {
  // Postgres daterange text like [2026-10-12,2026-10-19)
  const match = raw.match(/[[(]([^,]*),([^)\]]*)[)\]]/);
  if (!match) return null;
  const start = match[1]?.trim();
  const endExclusive = match[2]?.trim();
  if (!start || !endExclusive) return null;
  const endDate = new Date(`${endExclusive}T00:00:00Z`);
  endDate.setUTCDate(endDate.getUTCDate() - 1);
  return { start, end: endDate.toISOString().slice(0, 10) };
}

/** Inclusive window -> Postgres daterange text (end exclusive). */
export function toPgDaterange(window: DateWindow): string {
  const endExclusive = new Date(`${window.end}T00:00:00Z`);
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
  const endStr = endExclusive.toISOString().slice(0, 10);
  return `[${window.start},${endStr})`;
}
