import { LEAD_ACTIVITY_PRIORITIES, LEAD_ACTIVITY_PRIORITY_LABELS } from "@/features/crm/constants/leadActivityStatuses";
import { LEAD_MEETING_VENUES, LEAD_MEETING_VENUE_LABELS } from "@/features/crm/constants/leadMeetingVenues";

export const VENUE_SELECT_OPTIONS = LEAD_MEETING_VENUES.map((venue) => ({
  value: venue,
  label: LEAD_MEETING_VENUE_LABELS[venue],
}));

export const PRIORITY_SELECT_OPTIONS = LEAD_ACTIVITY_PRIORITIES.map((priority) => ({
  value: priority,
  label: LEAD_ACTIVITY_PRIORITY_LABELS[priority],
}));

export const COMPOSER_TABS = [
  { id: "note", label: "Note" },
  { id: "call", label: "Log call" },
  { id: "meeting", label: "Schedule meeting" },
  { id: "task", label: "Task" },
] as const;

/** Label above a lead dialog field. */
export const LEAD_FIELD_LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";
