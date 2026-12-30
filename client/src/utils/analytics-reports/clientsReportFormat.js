import { formatDate } from "@/utils/shared/formatDate";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { formatDateRange } from "@/utils/shared/periods";

// "Mar 1, 2026 – Mar 5, 2026", or one day
export function formatReportRange(range) {
  if (!range) return "Select date range";
  return formatDateRange(range);
}

export function formatPostedOn(postedDate, postedTime) {
  if (!postedDate || !postedTime) return "—";
  return `${formatDate(postedDate)} · ${keepTimeTogether(postedTime)}`;
}
