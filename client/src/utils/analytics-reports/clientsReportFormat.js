import { format, parseISO } from "date-fns";

import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { formatDays } from "@/utils/shared/periodUtils";

const formatDay = (date) => format(date, "MMM d, yyyy");

// "Mar 1, 2026 – Mar 5, 2026", or one day
export function formatReportRange(range) {
  if (!range) return "Select date range";
  return formatDays(range);
}

export const formatReportTableDate = (dateValue) => formatDay(parseISO(dateValue));

export function formatPostedOn(postedDate, postedTime) {
  if (!postedDate || !postedTime) return "—";
  return `${formatReportTableDate(postedDate)} · ${keepTimeTogether(postedTime)}`;
}
