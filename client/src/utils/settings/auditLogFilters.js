import { AUDIT_LOG_FILTERS } from "@/constants/settings/auditLog";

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
