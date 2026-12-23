import { CalendarDays, List } from "lucide-react";

// How the posts are shown. The view is in the address, so "Back" and a link keep it
export const POSTS_VIEWS = [
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "list", label: "List", icon: List },
];

// What the calendar shows at once
export const CALENDAR_VIEWS = [
  { id: "month", label: "Month" },
  { id: "week", label: "Week" },
  { id: "day", label: "Day" },
];

// The posts of all dates that wait for someone: ?show=late or ?show=changes. The Dashboard links to them
export const WAITING_POSTS = ["late", "changes"];

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// The quick choices of the list
export const POSTS_LIST_PRESETS = [
  { value: { mode: "period", period: "this_week" }, label: "This week" },
  { value: { mode: "period", period: "next_week" }, label: "Next week" },
];
