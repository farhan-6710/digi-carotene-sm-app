import type { Result } from "@/shared/types/result";
import type { DateRange } from "react-day-picker";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";

/** True when the calendar day falls inside an applied list date range. */
export function isPostsListDayInRange(
  year: number,
  month: number,
  date: number,
  range: { from?: Date; to?: Date } | undefined,
): boolean {
  if (!range?.from) return true;

  const day = new Date(year, month - 1, date);
  const from = startOfDay(range.from);
  const to = endOfDay(range.to ?? range.from);

  return isWithinInterval(day, { start: from, end: to });
}

/** "Dec 1, 2026 – Dec 7, 2026", one date when from = to, or "Date range" when unset. */
export function formatListRangeLabel(range: DateRange | undefined): string {
  if (!range?.from) return "Date range";
  const to = range.to ?? range.from;
  if (format(range.from, "yyyy-MM-dd") === format(to, "yyyy-MM-dd")) {
    return format(range.from, "MMM d, yyyy");
  }
  return `${format(range.from, "MMM d, yyyy")} – ${format(to, "MMM d, yyyy")}`;
}

/** The picked range with `to` defaulting to `from`, or the reason it cannot be applied. */
export function checkPickedRange(range: DateRange | undefined): Result<{ from: Date; to: Date }> {
  if (!range?.from) return { ok: false, error: "Select a start date." };
  const to = range.to ?? range.from;
  if (to < range.from) return { ok: false, error: "End date must be on or after the start date." };
  return { ok: true, value: { from: range.from, to } };
}
