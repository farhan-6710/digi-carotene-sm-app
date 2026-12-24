import { differenceInCalendarDays, format, parseISO } from "date-fns";

import { REPORT_MAX_DAYS } from "@/constants/analytics-reports/client-report/clientReport";

// "2026-12-01" → "1 Dec 2026"
export const formatReportDay = (day) => format(parseISO(day), "d MMM yyyy");

export const formatReportPeriod = (from, to) =>
  from === to ? formatReportDay(from) : `${formatReportDay(from)} – ${formatReportDay(to)}`;

// Why there is no report for this period, or null when there is one
export function findPeriodProblem(from, to) {
  if (differenceInCalendarDays(parseISO(to), parseISO(from)) < REPORT_MAX_DAYS) return null;
  return `A report can cover at most ${REPORT_MAX_DAYS} days. Choose a shorter period.`;
}
