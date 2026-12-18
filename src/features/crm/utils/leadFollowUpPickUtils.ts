import { DEFAULT_FOLLOW_UP_TIME } from "@/features/crm/constants/leadFollowUpPicks";
import type { LeadFollowUp } from "@/features/crm/types/followUpTypes";
import type { FollowUpDraft, FollowUpQuickPick, IstDateTime } from "@/features/crm/types/timelineTypes";
import {
  addDaysToDate,
  istDateString,
  weekdayOfDate,
} from "@/features/crm/utils/istDateUtils";
import type { PostDateTimeValue } from "@/features/posts-management/types/types";

/** Quick pick → IST date at the given time (11 AM unless the user already chose one). */
export function quickPickValue(pick: FollowUpQuickPick, time = DEFAULT_FOLLOW_UP_TIME): IstDateTime {
  const today = istDateString();
  const nextMonday = ((8 - weekdayOfDate(today)) % 7) || 7;
  const daysAhead = { tomorrow: 1, in_3_days: 3, next_monday: nextMonday }[pick];
  return { date: addDaysToDate(today, daysAhead), time };
}

/** Default next step for a new lead: today + the CRM settings offset, 11 AM. */
export function defaultFollowUp(offsetDays: number): IstDateTime {
  return { date: addDaysToDate(istDateString(), Math.max(1, offsetDays)), time: DEFAULT_FOLLOW_UP_TIME };
}

/** The earliest pending follow-up as form values (the one `setNextFollowUp` changes); undefined when none is pending. */
export function nextFollowUpDraft(followUps: LeadFollowUp[]): FollowUpDraft | undefined {
  const [next] = followUps
    .filter((followUp) => followUp.status === "pending")
    .sort((a, b) => (a.due_at ?? "").localeCompare(b.due_at ?? ""));
  return next && { date: next.follow_up_date, time: next.follow_up_time, note: next.note ?? "" };
}

export function toPickerValue(value: IstDateTime | null): PostDateTimeValue | null {
  if (!value?.date) return null;
  const [year, month, day] = value.date.split("-").map(Number);
  return { year, month, day, time: value.time };
}

export function fromPickerValue(value: PostDateTimeValue | null): IstDateTime | null {
  if (!value) return null;
  const month = String(value.month).padStart(2, "0");
  const day = String(value.day).padStart(2, "0");
  return { date: `${value.year}-${month}-${day}`, time: value.time };
}
