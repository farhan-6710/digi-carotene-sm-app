import { DEFAULT_FOLLOW_UP_TIME } from "@/constants/crm/leadFollowUpPicks";
import {
  addDaysToDate,
  isoToIstDateTime,
  istDateString,
  weekdayOfDate,
} from "@/utils/crm/istDateUtils";
import { isPastDue } from "@/utils/crm/leadListFormatUtils";

// Quick pick → IST date at the given time (11 AM unless the user already chose one)
export function quickPickValue(pick, time = DEFAULT_FOLLOW_UP_TIME) {
  const today = istDateString();
  const nextMonday = ((8 - weekdayOfDate(today)) % 7) || 7;
  const daysAhead = { tomorrow: 1, in_3_days: 3, next_monday: nextMonday }[pick];
  return { date: addDaysToDate(today, daysAhead), time };
}

// Default next step for a new lead: today + the CRM settings offset, 11 AM
export function defaultFollowUp(offsetDays) {
  return { date: addDaysToDate(istDateString(), Math.max(1, offsetDays)), time: DEFAULT_FOLLOW_UP_TIME };
}

// The follow-up that the form for a call starts with: the one that is still to come, else the default
export function followUpAfterCall(nextFollowUpAt, offsetDays) {
  return nextFollowUpAt && !isPastDue(nextFollowUpAt) ? isoToIstDateTime(nextFollowUpAt) : defaultFollowUp(offsetDays);
}

// The earliest pending follow-up as form values (the one the server changes); undefined when none is pending
export function nextFollowUpDraft(followUps) {
  const [next] = followUps
    .filter((followUp) => followUp.status === "pending")
    .sort((a, b) => (a.due_at ?? "").localeCompare(b.due_at ?? ""));
  return next && { date: next.follow_up_date, time: next.follow_up_time, note: next.note ?? "" };
}

// A follow-up date and time as the date picker wants it
export function toPickerValue(value) {
  if (!value?.date) return null;
  const [year, month, day] = value.date.split("-").map(Number);
  return { year, month, day, time: value.time };
}

// What the date picker gives, as the server wants it
export function fromPickerValue(value) {
  if (!value) return null;
  const month = String(value.month).padStart(2, "0");
  const day = String(value.day).padStart(2, "0");
  return { date: `${value.year}-${month}-${day}`, time: value.time };
}
