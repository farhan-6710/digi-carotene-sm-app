import { format, isThisYear, parseISO } from "date-fns";

import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// The title of a post, also when it has none
export const getPostTitle = (post) => post.post_title?.trim() || "Post without a title";

// Whose post it is: "Lotus Clinic social · Lotus Clinic"
export const getPostPlace = (post) =>
  [post.project_name?.trim(), post.client_name?.trim()].filter(Boolean).join(" · ");

// A day and time of a post in words: "Wed, Dec 23 · 10:00 AM", with the year when it is another one. Without a day: "—"
export function toDayAndTimeText(date, time) {
  if (!date) return "—";
  const day = parseISO(date);
  const dayText = format(day, isThisYear(day) ? "EEE, MMM d" : "EEE, MMM d, yyyy");
  return [dayText, keepTimeTogether(time?.trim() ?? "")].filter(Boolean).join(" · ");
}
