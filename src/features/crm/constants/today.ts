import { AlarmClock, CalendarClock, Sparkles, Users, type LucideIcon } from "lucide-react";

import type { LeadLogPrompt } from "@/features/crm/types/leadFlowTypes";
import type { MyDaySectionId } from "@/features/crm/types/myDayComponents";
import type { TodayTab } from "@/features/crm/types/todayTypes";

export const TODAY_TAB_PARAM = "tab";

export const TODAY_TABS: { id: TodayTab; label: string }[] = [
  { id: "todo", label: "To-do" },
  { id: "activity", label: "Recent activity" },
];

export const TODAY_SCOPE_TABS = [
  { id: "me", label: "My leads" },
  { id: "all", label: "Everyone" },
];

export const SCOPE_ME = "me";
export const SCOPE_ALL = "all";
export const RECENT_ACTIVITY_LIMIT = 30;

/** Going-cold leads listed in the Today side rail before "+N more". */
export const COLD_PREVIEW_LIMIT = 6;

/** Icon and accent per Today queue section; overdue is the only alarming one. */
export const MY_DAY_SECTION_STYLE: Record<MyDaySectionId, { icon: LucideIcon; className: string }> = {
  overdue: { icon: AlarmClock, className: "bg-destructive/10 text-destructive" },
  meetings: { icon: Users, className: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  dueToday: { icon: CalendarClock, className: "bg-primary/15 text-primary" },
  newLeads: { icon: Sparkles, className: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
};

/** Asked after "Log first contact" on a new lead. */
export const FIRST_CONTACT_PROMPT: LeadLogPrompt = {
  title: "Log first contact?",
  description: "Save the call or WhatsApp so this lead leaves New.",
  callTitle: "Call",
};
