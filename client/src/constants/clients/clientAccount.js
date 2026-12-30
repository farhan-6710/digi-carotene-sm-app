// Matches the `clients.lifecycle` CHECK constraint (migration 105).
export const CLIENT_LIFECYCLE_LABELS = {
  onboarding: "Onboarding",
  active: "Active",
  at_risk: "At risk",
  paused: "Paused",
  churned: "Churned",
};

export const CLIENT_LIFECYCLE_OPTIONS = Object.entries(CLIENT_LIFECYCLE_LABELS).map(([value, label]) => ({ value, label }));

export const DEFAULT_CLIENT_LIFECYCLE = "active";

// The filter for renewals that are late or in the next 30 days, in the address as ?renewal=30
export const RENEWAL_FILTER_PARAM = "renewal";
export const RENEWAL_FILTER_VALUE = "30";
export const RENEWAL_WINDOW_DAYS = 30;
