import { CalendarDays, List } from "lucide-react";

export const CALENDAR_DAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

/** Calendar / List switch on the Postings Calendar page. */
export const POSTS_VIEW_OPTIONS = [
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "list", label: "List", icon: List },
] as const;
