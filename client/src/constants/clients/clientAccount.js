// Matches the `clients.lifecycle` CHECK constraint (migration 105).
const CLIENT_LIFECYCLES = [
  "onboarding",
  "active",
  "at_risk",
  "paused",
  "churned",
];

export const CLIENT_LIFECYCLE_LABELS = {
  onboarding: "Onboarding",
  active: "Active",
  at_risk: "At risk",
  paused: "Paused",
  churned: "Churned",
};

export const CLIENT_LIFECYCLE_BADGE_CLASS = {
  onboarding: "bg-status-scheduled/10 text-status-scheduled",
  active: "bg-status-done/10 text-status-done",
  at_risk: "bg-status-changes-suggested/10 text-status-changes-suggested",
  paused: "bg-muted text-muted-foreground",
  churned: "bg-destructive/10 text-destructive",
};

export const CLIENT_LIFECYCLE_OPTIONS = CLIENT_LIFECYCLES.map((value) => ({
  value,
  label: CLIENT_LIFECYCLE_LABELS[value],
}));

export const DEFAULT_CLIENT_LIFECYCLE = "active";

export const SALES_HISTORY_NOTES_LIMIT = 5;

// "Renewal in next 30 days" list filter.
export const RENEWAL_FILTER_PARAM = "renewal";
export const RENEWAL_FILTER_VALUE = "30";
export const RENEWAL_WINDOW_DAYS = 30;
