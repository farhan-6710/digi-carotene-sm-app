import type { ClientLifecycle } from "@/features/clients-management/types/types";

/** Matches the `clients.lifecycle` CHECK constraint (migration 105). */
export const CLIENT_LIFECYCLES: ClientLifecycle[] = [
  "onboarding",
  "active",
  "at_risk",
  "paused",
  "churned",
];

export const CLIENT_LIFECYCLE_LABELS: Record<ClientLifecycle, string> = {
  onboarding: "Onboarding",
  active: "Active",
  at_risk: "At risk",
  paused: "Paused",
  churned: "Churned",
};

export const CLIENT_LIFECYCLE_BADGE_CLASS: Record<ClientLifecycle, string> = {
  onboarding: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  at_risk: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  paused: "bg-muted text-muted-foreground",
  churned: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export const CLIENT_LIFECYCLE_OPTIONS = CLIENT_LIFECYCLES.map((value) => ({
  value,
  label: CLIENT_LIFECYCLE_LABELS[value],
}));

export const DEFAULT_CLIENT_LIFECYCLE: ClientLifecycle = "active";

export const SALES_HISTORY_NOTES_LIMIT = 5;

/** "Renewal in next 30 days" list filter. */
export const RENEWAL_FILTER_PARAM = "renewal";
export const RENEWAL_FILTER_VALUE = "30";
export const RENEWAL_WINDOW_DAYS = 30;
