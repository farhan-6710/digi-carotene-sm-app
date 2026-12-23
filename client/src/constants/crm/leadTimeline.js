import {
  CalendarClock,
  CheckSquare,
  GitBranch,
  History,
  Link2,
  Phone,
  StickyNote,
  Users,
} from "lucide-react";

export const TIMELINE_FILTERS = [
  { id: "all", label: "All" },
  { id: "notes", label: "Notes" },
  { id: "activities", label: "Activities" },
  { id: "system", label: "Changes" },
];

export const TIMELINE_ICONS = {
  note: StickyNote,
  call: Phone,
  meeting: Users,
  task: CheckSquare,
  follow_up: CalendarClock,
  attachment: Link2,
  stage: GitBranch,
  audit: History,
};

export const TIMELINE_EMPTY_MESSAGES = {
  all: "Nothing here yet. Log a call or add a note.",
  notes: "No notes yet.",
  activities: "No calls, meetings or tasks yet.",
  system: "No stage or owner changes yet.",
};
