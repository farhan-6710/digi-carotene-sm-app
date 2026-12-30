import { differenceInCalendarDays, format, parseISO } from "date-fns";

import { CLIENT_LIFECYCLE_LABELS, RENEWAL_WINDOW_DAYS } from "@/constants/clients/clientAccount";

// "2026-12-03" → "Dec 3, 2026" (date-only columns, no time zone shift).
export function formatClientDate(date) {
  return date ? format(parseISO(date), "MMM d, yyyy") : "—";
}

// "Tomorrow", "In 12 days" or "3 days late"
function describeDays(days) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "1 day late";
  return days > 0 ? `In ${days} days` : `${-days} days late`;
}

// How close the renewal is: { text, isLate, isSoon }. Null without a date, and for a client who has left
export function getRenewal(client, today = new Date()) {
  if (!client.renewal_date || !client.is_active || client.lifecycle === "churned") return null;

  const days = differenceInCalendarDays(parseISO(client.renewal_date), today);
  return { text: describeDays(days), isLate: days < 0, isSoon: days >= 0 && days <= RENEWAL_WINDOW_DAYS };
}

// The status of a client in one word. Inactive wins over the lifecycle
export function getClientStatus(client) {
  if (!client.is_active) return { label: "Inactive", isOn: false };
  return {
    label: CLIENT_LIFECYCLE_LABELS[client.lifecycle],
    isOn: client.lifecycle !== "paused" && client.lifecycle !== "churned",
  };
}

// Whether the client can use the portal, and why. Nobody can see here if they were invited or have signed in
export function getPortalAccess(client) {
  if (!client.is_active) return { label: "Closed", hint: "The client is inactive" };
  if (!client.email) return { label: "No email", hint: "They can't sign in yet" };
  return { label: "Can sign in", hint: null };
}

// The names of the account facts that nobody has filled in yet, such as "renewal date"
export function getMissingFacts(client) {
  return [
    client.services.length === 0 && "services",
    !client.account_owner_id && "account owner",
    client.retainer_monthly === null && "retainer",
    !client.contract_start && "contract start",
    !client.renewal_date && "renewal date",
    !client.primary_contact_name && "contact name",
  ].filter(Boolean);
}
