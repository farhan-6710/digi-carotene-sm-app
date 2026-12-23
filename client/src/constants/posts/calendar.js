import { CalendarDays, Clock3, List, MessageSquareWarning } from "lucide-react";

export const CALENDAR_DAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

// How the Posts page shows the posts: those of a month, or those of all dates that wait for someone
export const POSTS_VIEW_OPTIONS = [
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "list", label: "List", icon: List },
  { id: "late", label: "Late", icon: Clock3 },
  { id: "changes", label: "Changes", icon: MessageSquareWarning },
];

// Those of all dates. They are in the address, so the Dashboard can link to them
export const POSTS_ALL_DATES_VIEWS = ["late", "changes"];
