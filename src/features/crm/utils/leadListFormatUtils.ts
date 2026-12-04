import { BUSINESS_TIMEZONE } from "@/features/crm/constants/leadOutcomes";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

const inrFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** "3 Dec 2026" in IST. Empty for null. */
export function formatIstDate(iso: string | null | undefined): string {
  return iso ? dateFormat.format(new Date(iso)) : "";
}

/** "3 Dec, 7:30 pm" in IST. Empty for null. */
export function formatIstDateTime(iso: string | null | undefined): string {
  return iso ? dateTimeFormat.format(new Date(iso)) : "";
}

export function formatInr(amount: number | null | undefined): string {
  return amount === null || amount === undefined ? "" : inrFormat.format(amount);
}

export function isPastDue(iso: string | null, now: Date = new Date()): boolean {
  return iso !== null && new Date(iso).getTime() < now.getTime();
}
