import { LEAD_DEAL_SUFFIX } from "@/constants/leads/leadFormOptions";
import { BUSINESS_TIMEZONE } from "@/constants/crm-settings/crmSettings";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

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

// "3 Dec 2026" in IST. Empty for null
export function formatIstDate(iso) {
  return iso ? dateFormat.format(new Date(iso)) : "";
}

// "3 Dec, 7:30 pm" in IST. The time never breaks over two lines. Empty for null
export function formatIstDateTime(iso) {
  return iso ? keepTimeTogether(dateTimeFormat.format(new Date(iso))) : "";
}

// "₹25,000"; empty when there is no amount
export function formatInr(amount) {
  return amount === null || amount === undefined ? "" : inrFormat.format(amount);
}

// "₹25,000/mo" or "₹1,50,000 one-time"; empty when no amount is set
export function formatDealValue(lead) {
  const amount = formatInr(lead.expected_value_monthly);
  return amount ? `${amount}${LEAD_DEAL_SUFFIX[lead.deal_type]}` : "";
}

// "₹80,000/mo + ₹2,00,000 one-time"; parts that are zero are left out
export function formatDealTotals(totals) {
  const parts = [
    totals.monthly ? `${formatInr(totals.monthly)}${LEAD_DEAL_SUFFIX.retainer}` : "",
    totals.oneTime ? `${formatInr(totals.oneTime)}${LEAD_DEAL_SUFFIX.one_time}` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" + ") : formatInr(0);
}

export function isPastDue(iso) {
  return iso !== null && new Date(iso).getTime() < Date.now();
}

// "1 lead" or "12 leads"
export const countLeads = (count) => `${count} lead${count === 1 ? "" : "s"}`;
