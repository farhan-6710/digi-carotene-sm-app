import { DEFAULT_STAGE_CONFIG } from "@/constants/crm/leadStages";

// All dates and times of the CRM are in India time
export const BUSINESS_TIMEZONE = "Asia/Kolkata";

// Used until the settings have loaded
export const DEFAULT_CRM_SETTINGS = {
  stage_config: DEFAULT_STAGE_CONFIG,
  fallback_owner_id: null,
  follow_up_offset_days: 1,
  no_answer_nudge_attempts: 3,
  cold_after_days: 14,
};

// The fields of the follow-up defaults card. The names are the columns, the server checks the limits
export const FOLLOW_UP_DEFAULT_FIELDS = [
  { name: "follow_up_offset_days", label: "Next follow-up", hint: "How long after a call or a new lead to follow up, as a suggestion. 0 to 30", unit: "days", min: 0, max: 30 },
  { name: "no_answer_nudge_attempts", label: "Unanswered calls", hint: "Saved, but not used anywhere yet. 1 to 10", unit: "calls", min: 1, max: 10 },
  { name: "cold_after_days", label: "Cold after", hint: "How long without contact until a lead counts as cold. 1 to 90", unit: "days", min: 1, max: 90 },
];

export const CRM_PICKLIST_TYPE_LABELS = {
  source: "Sources",
  industry: "Industries",
  service: "Services",
  city: "Cities",
  lost_reason: "Lost reasons",
};

export const CRM_PICKLIST_DESCRIPTIONS = {
  source: "Add the places your leads come from. The channel decides where a source counts in reports.",
  lost_reason: "Your team picks one of these when they mark a lead as Lost or Junk.",
  service: "Add the services a lead can ask for.",
  industry: "Add the kinds of business your leads run.",
  city: "Add the cities your leads are in.",
};

export const PICKLIST_SWITCH_OFF_TEXT =
  "You can't delete a value, but you can switch it off. Leads that have it keep it.";

// A picklist with this many values gets a search field
export const PICKLIST_SEARCH_FROM = 12;

// Second dropdown of a list row; the first option is the default for new values
export const CRM_PICKLIST_CATEGORIES = {
  source: [
    { value: "inbound", label: "Inbound" },
    { value: "outbound", label: "Outbound" },
    { value: "referral", label: "Referral" },
  ],
  lost_reason: [
    { value: "both", label: "Both" },
    { value: "lost", label: "Lost" },
    { value: "junk", label: "Junk" },
  ],
};

export const OTHER_LOST_REASON = "other";
