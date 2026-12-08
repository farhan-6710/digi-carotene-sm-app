import {
  CalendarClock,
  CheckSquare,
  GitBranch,
  History,
  Link2,
  Phone,
  StickyNote,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { LeadTimelineFilter, LeadTimelineKind } from "@/features/crm/types/timelineTypes";

export const TIMELINE_FILTERS: { id: LeadTimelineFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "notes", label: "Notes" },
  { id: "activities", label: "Activities" },
  { id: "system", label: "System" },
];

export const TIMELINE_ICONS: Record<LeadTimelineKind, LucideIcon> = {
  note: StickyNote,
  call: Phone,
  meeting: Users,
  task: CheckSquare,
  follow_up: CalendarClock,
  attachment: Link2,
  stage: GitBranch,
  audit: History,
};

export const TIMELINE_EMPTY_MESSAGES: Record<LeadTimelineFilter, string> = {
  all: "Nothing here yet. Add a note or log a call above.",
  notes: "No notes yet. Use the Note tab above.",
  activities: "No calls, meetings or tasks yet.",
  system: "No stage or owner changes yet.",
};

/** Icon chip colour per timeline kind; system rows stay muted so people's work stands out. */
export const TIMELINE_ICON_CLASS: Record<LeadTimelineKind, string> = {
  note: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  call: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  meeting: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  task: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  follow_up: "bg-primary/15 text-primary",
  attachment: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  stage: "bg-muted text-muted-foreground",
  audit: "bg-muted text-muted-foreground",
};

/** Most open items listed in the lead sidebar's "Up next" card. */
export const OPEN_ITEMS_LIMIT = 5;
