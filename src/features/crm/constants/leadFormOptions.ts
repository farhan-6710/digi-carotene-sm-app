import { LEAD_ACTIVITY_PRIORITIES, LEAD_ACTIVITY_PRIORITY_LABELS } from "@/features/crm/constants/leadActivityStatuses";
import { LEAD_MEETING_VENUES, LEAD_MEETING_VENUE_LABELS } from "@/features/crm/constants/leadMeetingVenues";
import { REMINDER_OPTIONS } from "@/features/crm/constants/leadOutcomes";

export const LEAD_SCORE_OPTIONS = [1, 2, 3, 4, 5].map((score) => ({
  value: String(score),
  label: `${score} / 5`,
}));

/** ComboBox needs string values; "none" = no reminder. */
export const REMINDER_SELECT_OPTIONS = REMINDER_OPTIONS.map((option) => ({
  value: option.value === null ? "none" : String(option.value),
  label: option.label,
}));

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
