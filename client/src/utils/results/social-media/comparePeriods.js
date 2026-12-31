import { differenceInCalendarDays } from "date-fns";

import { STORED_DAYS } from "@/constants/results/social-media/socialMedia";
import { addDays, parseIsoDay } from "@/utils/shared/isoDay";

// False when the whole period is after the last day with numbers, such as a new month before its first update
export const hasNumbersIn = ({ from }, lastDay) => Boolean(lastDay) && (!from || from <= lastDay);

// The days right before the period, as many as the period has numbers for: { from, to, days }. lastDay: the last day
// with numbers, so December until the 23rd is compared with 23 days and not with a whole month.
// Null when there is nothing fair to compare with: "All", or days we never loaded
export function getPeriodBefore({ from, to }, lastDay) {
  if (!from || !lastDay) return null;

  const end = to < lastDay ? to : lastDay;
  if (end < from) return null;

  const days = differenceInCalendarDays(parseIsoDay(end), parseIsoDay(from)) + 1;
  const before = { from: addDays(from, -days), to: addDays(from, -1), days };
  return before.from < addDays(lastDay, 1 - STORED_DAYS) ? null : before;
}

// How much a number changed, in whole percent. Null when there was nothing before, because no percentage says that
export function getChangePercent(now, before) {
  return before > 0 ? Math.round(((now - before) / before) * 100) : null;
}

// Followers have fewer days than posts: Instagram keeps 30, and none for today. So the last days before the period are
// taken, as many as the period has. Undefined when some of them are missing
export function countFollowersBefore(daysNow, daysBefore) {
  if (daysNow.length === 0 || daysBefore.length < daysNow.length) return undefined;
  return daysBefore.slice(-daysNow.length).reduce((sum, day) => sum + day.followers_gained, 0);
}
