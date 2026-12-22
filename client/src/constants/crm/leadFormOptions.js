import { LEAD_ACTIVITY_PRIORITIES, LEAD_ACTIVITY_PRIORITY_LABELS } from "@/constants/crm/leadActivityStatuses";
import { LEAD_MEETING_VENUES, LEAD_MEETING_VENUE_LABELS } from "@/constants/crm/leadMeetingVenues";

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
];

/** Label above a lead dialog field. */
export const LEAD_FIELD_LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

/** Retainer vs one-off project: what the lead's deal value means. */
export const LEAD_DEAL_TYPE_OPTIONS = [
  { id: "retainer", label: "Monthly retainer" },
  { id: "one_time", label: "One-time project" },
];

export const LEAD_DEAL_AMOUNT_LABEL = { retainer: "Monthly fee (₹)", one_time: "Project value (₹)" };

/** Shown after a deal amount: "₹25,000/mo" or "₹1,50,000 one-time". */
export const LEAD_DEAL_SUFFIX = { retainer: "/mo", one_time: " one-time" };

/** Deal type → label, for history rows ("Deal type: Monthly retainer → One-time project"). */
export const LEAD_DEAL_TYPE_LABELS = Object.fromEntries(
  LEAD_DEAL_TYPE_OPTIONS.map((option) => [option.id, option.label]),
);

/** The name of saving a lead, so the dialog around the form knows that it is busy. */
export const SAVE_LEAD = ["save-lead"];
