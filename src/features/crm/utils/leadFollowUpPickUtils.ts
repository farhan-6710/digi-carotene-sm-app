import { DEFAULT_FOLLOW_UP_TIME } from "@/features/crm/constants/leadFollowUpPicks";
import type { FollowUpQuickPick, IstDateTime } from "@/features/crm/types/timelineTypes";
import {
  addDaysToDate,
  istDateString,
  weekdayOfDate,
} from "@/features/crm/utils/istDateUtils";
import type { PostDateTimeValue } from "@/features/posts-management/types/types";

/** Quick pick → IST date at 11 AM. "custom" returns null (user picks). */
export function quickPickValue(pick: FollowUpQuickPick): IstDateTime | null {
  const today = istDateString();
  if (pick === "tomorrow") return { date: addDaysToDate(today, 1), time: DEFAULT_FOLLOW_UP_TIME };
  if (pick === "in_3_days") return { date: addDaysToDate(today, 3), time: DEFAULT_FOLLOW_UP_TIME };
  if (pick === "next_monday") {
    const daysAhead = ((8 - weekdayOfDate(today)) % 7) || 7;
    return { date: addDaysToDate(today, daysAhead), time: DEFAULT_FOLLOW_UP_TIME };
  }
  return null;
}

/** Default next step for a new lead: today + the CRM settings offset, 11 AM. */
export function defaultFollowUp(offsetDays: number): IstDateTime {
  return { date: addDaysToDate(istDateString(), Math.max(1, offsetDays)), time: DEFAULT_FOLLOW_UP_TIME };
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
