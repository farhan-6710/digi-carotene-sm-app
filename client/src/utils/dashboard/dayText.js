import { differenceInCalendarDays, format } from "date-fns";

import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

// How many days from today: 0 is today, -1 yesterday
export const daysFromToday = (day, now = new Date()) => differenceInCalendarDays(parseUrlDateParam(day), now);

// A day such as "2026-12-23" in words: "today", "yesterday", "tomorrow" or "Dec 26"
export function dayText(day, now = new Date()) {
  const names = { "-1": "yesterday", 0: "today", 1: "tomorrow" };
  return names[daysFromToday(day, now)] ?? format(parseUrlDateParam(day), "MMM d");
}

// "Late since yesterday", or for today since which time
export const lateText = (day, time, now = new Date()) =>
  keepTimeTogether(`Late since ${daysFromToday(day, now) === 0 ? time : dayText(day, now)}`);
