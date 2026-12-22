import { statusOptions } from "@/constants/posts/postsManagement";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// The address of a report holds its days and statuses: ?from=2026-12-01&to=2026-12-31&status=posted,scheduled

// The days of the report, or null without a start date. No end date, a wrong one or one before the start: one day
export function readReportRange(searchParams) {
  const from = parseUrlDateParam(searchParams.get("from"));
  if (!from) return null;

  const to = parseUrlDateParam(searchParams.get("to"));
  return { from, to: to && to >= from ? to : from };
}

// The chosen statuses. An empty list means all of them
export function readReportStatuses(searchParams) {
  const chosen = (searchParams.get("status") ?? "").split(",").map((status) => status.trim());
  return [...new Set(chosen)].filter((status) => statusOptions.includes(status));
}

export function withReportRange(searchParams, { from, to }) {
  const next = new URLSearchParams(searchParams);
  next.set("from", serializeUrlDate(from));
  next.set("to", serializeUrlDate(to));
  return next;
}

export function withReportStatuses(searchParams, statuses) {
  const next = new URLSearchParams(searchParams);
  if (statuses.length === 0) next.delete("status");
  else next.set("status", statuses.join(","));
  return next;
}

// Switch one status on or off. Without the last one, all statuses are shown again
export function toggleReportStatus(statuses, status) {
  return statuses.includes(status) ? statuses.filter((entry) => entry !== status) : [...statuses, status];
}

// What is wrong with the days picked in the calendar, or null
export function findReportRangeError(range) {
  if (!range?.from) return "Select a start date for the report.";
  if (range.to && range.to < range.from) return "End date must be on or after the start date.";
  return null;
}
