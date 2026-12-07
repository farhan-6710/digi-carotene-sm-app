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
