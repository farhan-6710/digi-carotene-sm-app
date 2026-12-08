import type { TodayTab } from "@/features/crm/types/todayTypes";

export const TODAY_TAB_PARAM = "tab";

export const TODAY_TABS: { value: TodayTab; label: string }[] = [
  { value: "todo", label: "To-do" },
  { value: "activity", label: "Activity" },
];

export const SCOPE_ME = "me";
export const SCOPE_ALL = "all";
export const RECENT_ACTIVITY_LIMIT = 30;
