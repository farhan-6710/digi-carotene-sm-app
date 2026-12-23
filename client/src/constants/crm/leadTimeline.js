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
  { id: "system", label: "System" },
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
  all: "Nothing here yet. Add a note or log a call above.",
  notes: "No notes yet. Use the Note tab above.",
  activities: "No calls, meetings or tasks yet.",
  system: "No stage or owner changes yet.",
};

// Icon chip colour per timeline kind; system rows stay muted so people's work stands out
export const TIMELINE_ICON_CLASS = {
  note: "bg-status-changes-suggested/10 text-status-changes-suggested",
  call: "bg-status-scheduled/10 text-status-scheduled",
  meeting: "bg-status-sent-for-approval/10 text-status-sent-for-approval",
  task: "bg-status-done/10 text-status-done",
  follow_up: "bg-secondary text-secondary-foreground",
  attachment: "bg-muted text-foreground",
  stage: "bg-muted text-muted-foreground",
  audit: "bg-muted text-muted-foreground",
};

// Most open items listed in the lead sidebar's "Up next" card
export const OPEN_ITEMS_LIMIT = 5;
