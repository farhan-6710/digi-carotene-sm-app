import { format, isThisYear, parseISO } from "date-fns";

import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// A day and time of a post in words: "Wed, Dec 23 · 10:00 AM", with the year when it is another one. Without a day: "—"
export function toDayAndTimeText(date, time) {
  if (!date) return "—";
  const day = parseISO(date);
  const dayText = format(day, isThisYear(day) ? "EEE, MMM d" : "EEE, MMM d, yyyy");
  return [dayText, keepTimeTogether(time?.trim() ?? "")].filter(Boolean).join(" · ");
}
