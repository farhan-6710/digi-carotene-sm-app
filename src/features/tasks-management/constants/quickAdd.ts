import type { TaskPriority } from "@/features/tasks-management/types/types";
import type { TaskType } from "@/features/tasks-management/types/quickAdd";

/** Words after `!`. */
export const QUICK_ADD_PRIORITIES: Record<string, TaskPriority> = {
  high: "high", urgent: "high", h: "high",
  medium: "medium", med: "medium", m: "medium",
  low: "low", l: "low",
};

/** Words after `#`. */
export const QUICK_ADD_TYPES: Record<string, TaskType> = {
  design: "design",
  video: "video_edit", video_edit: "video_edit", edit: "video_edit",
  copy: "copy", writing: "copy",
  ads: "ads", ad: "ads",
  posting: "posting", post: "posting",
  report: "report",
  meeting: "meeting", call: "meeting",
  admin: "admin",
  other: "other",
};

export const QUICK_ADD_ME = "me";
/** What a date without a time, or a task without either, gets: the end of the day. */
export const QUICK_ADD_DEFAULT_TIME = "7:00 PM";
export const QUICK_ADD_HOTKEYS = ["q", "c"];

/** Sunday is 0, as in `Date.getUTCDay`. */
export const WEEKDAY_PREFIXES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** Whole words only, so "Monthly" or "Decor" are not dates. */
export const WEEKDAY_WORDS = "sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?";
export const MONTH_WORDS =
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
export const MONTH_PREFIXES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export const QUICK_ADD_CHIP_CLASS = "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground";
