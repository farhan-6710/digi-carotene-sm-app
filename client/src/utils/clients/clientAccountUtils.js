import { addDays, format, parseISO } from "date-fns";

import { RENEWAL_WINDOW_DAYS } from "@/constants/clients/clientAccount";

// "2026-12-03" → "Dec 3, 2026" (date-only columns, no time zone shift).
export function formatClientDate(date) {
  return date ? format(parseISO(date), "MMM d, yyyy") : "—";
}

// Renewal between today and today + 30 days (inclusive).
export function isRenewalDueSoon(client) {
  if (!client.renewal_date) return false;
  const today = new Date();
  const start = format(today, "yyyy-MM-dd");
  const end = format(addDays(today, RENEWAL_WINDOW_DAYS), "yyyy-MM-dd");
  return client.renewal_date >= start && client.renewal_date <= end;
}
