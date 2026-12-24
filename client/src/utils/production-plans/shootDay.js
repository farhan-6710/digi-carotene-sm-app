import { format, isSameYear } from "date-fns";

import { daysFromToday } from "@/utils/dashboard/dayText";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

// "Sat, Dec 26", with the year when it is another one
export function formatShootDay(day, now = new Date()) {
  const date = parseUrlDateParam(day);
  return format(date, isSameYear(date, now) ? "EEE, MMM d" : "EEE, MMM d, yyyy");
}

// "Today", "Tomorrow", "In 3 days" or "5 days ago"
export function daysAwayText(day, now = new Date()) {
  const days = daysFromToday(day, now);
  const names = { "-1": "Yesterday", 0: "Today", 1: "Tomorrow" };
  return names[days] ?? (days > 0 ? `In ${days} days` : `${-days} days ago`);
}

// The shoot of a plan in one line: "Shoot Sat, Dec 26, in 3 days"
export function getShootText(plan, now = new Date()) {
  if (!plan.shoot_date) return "No shoot date yet";
  return `Shoot ${formatShootDay(plan.shoot_date, now)}, ${daysAwayText(plan.shoot_date, now).toLowerCase()}`;
}
