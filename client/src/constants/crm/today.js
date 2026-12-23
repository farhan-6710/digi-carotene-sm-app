import { AlarmClock, CalendarClock, Sparkles, Users } from "lucide-react";

export const TODAY_TAB_PARAM = "tab";

export const TODAY_TABS = [
  { id: "todo", label: "To-do" },
  { id: "activity", label: "Recent activity" },
  { id: "all", label: "All activities" },
];

export const TODAY_SCOPE_TABS = [
  { id: "me", label: "My leads" },
  { id: "all", label: "Everyone" },
];

export const SCOPE_ME = "me";
export const SCOPE_ALL = "all";
export const RECENT_ACTIVITY_LIMIT = 30;

// Going-cold leads listed in the Today cards beside the list before "+N more"
export const COLD_PREVIEW_LIMIT = 6;

// Icon and colour per Today queue section; overdue is the only alarming one
export const TODAY_SECTION_STYLE = {
  overdue: { icon: AlarmClock, className: "bg-destructive/10 text-destructive" },
  meetings: { icon: Users, className: "bg-status-sent-for-approval/10 text-status-sent-for-approval" },
  dueToday: { icon: CalendarClock, className: "bg-secondary text-secondary-foreground" },
  newLeads: { icon: Sparkles, className: "bg-status-scheduled/10 text-status-scheduled" },
};

// How long the call takes that is saved with "Log first contact"
export const FIRST_CONTACT_MINUTES = 5;
