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
  { name: "follow_up_offset_days", label: "Default next-step offset (days, 0–30)", min: 0, max: 30 },
  { name: "no_answer_nudge_attempts", label: "No-answer attempts before nudge (1–10)", min: 1, max: 10 },
  { name: "cold_after_days", label: "Lead goes cold after (days, 1–90)", min: 1, max: 90 },
];

export const CRM_PICKLIST_TYPE_LABELS = {
  source: "Sources",
  industry: "Industries",
  service: "Services",
  city: "Cities",
  lost_reason: "Lost reasons",
};

export const CRM_PICKLIST_DESCRIPTIONS = {
  source: "Where leads come from. The channel decides how a source counts in reports.",
  lost_reason: "Asked when a lead is marked Lost or Junk.",
  service: "What a lead can be interested in. Switched-off values stay on existing leads.",
  industry: "The kind of business a lead runs. Switched-off values stay on existing leads.",
  city: "Where leads are based. Switched-off values stay on existing leads.",
};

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
