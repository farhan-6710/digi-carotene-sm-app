import { AUDIT_LOG_FILTERS } from "@/constants/settings/auditLog";
import { getPeriodRange } from "@/utils/shared/periodUtils";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// The filters in the address. A filter that is not set is null
export function readAuditFilters(searchParams) {
  return Object.fromEntries(AUDIT_LOG_FILTERS.map((name) => [name, searchParams.get(name)]));
}

// The page in the address, the first one is 0
export function readAuditPage(searchParams) {
  return Math.max(0, Math.floor(Number(searchParams.get("page"))) || 0);
}

// The address with some filters changed. It goes back to the first page, and keeps the rest, such as the open tab
export function withAuditFilters(searchParams, changes) {
  const next = new URLSearchParams(searchParams);
  for (const [name, value] of Object.entries(changes)) {
    if (value) next.set(name, value);
    else next.delete(name);
  }
  next.delete("page");
  return next;
}

// The address with another page open
export function withAuditPage(searchParams, page) {
  const next = new URLSearchParams(searchParams);
  if (page > 0) next.set("page", String(page));
  else next.delete("page");
  return next;
}

// The days in the address as the period picker wants them. Null when one of the two is missing or broken
export function auditDaysToPeriod({ from, to }) {
  if (!from && !to) return { mode: "all" };
  const range = { from: parseUrlDateParam(from), to: parseUrlDateParam(to) };
  return range.from && range.to ? { mode: "range", ...range } : null;
}

// The first and last day of a period, for the address
export function periodToAuditDays(period) {
  const range = getPeriodRange(period);
  return { from: range && serializeUrlDate(range.from), to: range && serializeUrlDate(range.to) };
}
