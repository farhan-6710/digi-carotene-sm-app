import type { LeadDatePreset, LeadFollowUpFilter, LeadListFilters, LeadSortDir, LeadSortKey } from "@/features/crm/types/leadListTypes";

/** URL query keys for the leads list and board. Filters live in the URL so views can be shared. */
export const LEAD_PARAM = {
  SEARCH: "q",
  STAGE: "stage",
  OWNER: "owner",
  SOURCE: "source",
  INDUSTRY: "industry",
  SERVICE: "service",
  CREATED: "created",
  MOVED: "moved",
  FOLLOW_UP: "followUp",
  SORT: "sort",
  DIR: "dir",
  CLOSED: "closed",
  DELETED: "deleted",
} as const;

/** Not part of a saved view (UI mode, not a filter). */
export const LEAD_NON_FILTER_PARAMS: string[] = [LEAD_PARAM.DELETED];

export const OWNER_ME = "me";

export const LEAD_DATE_PRESETS: LeadDatePreset[] = [
  "all",
  "today",
  "this_week",
  "this_month",
  "last_30_days",
];

export const LEAD_DATE_PRESET_LABELS: Record<LeadDatePreset, string> = {
  all: "All time",
  today: "Today",
  this_week: "This week",
  this_month: "This month",
  last_30_days: "Last 30 days",
};

export const LEAD_FOLLOW_UP_FILTER_OPTIONS: LeadFollowUpFilter[] = [
  "all",
  "overdue",
  "today",
  "upcoming",
  "none",
];

export const LEAD_FOLLOW_UP_FILTER_TEXT: Record<LeadFollowUpFilter, string> = {
  all: "Any follow-up",
  overdue: "Overdue",
  today: "Due today",
  upcoming: "Upcoming",
  none: "No next step",
};

export const LEAD_SORT_KEYS: LeadSortKey[] = [
  "created",
  "next_follow_up",
  "last_activity",
  "stage",
  "expected_value",
];

export const LEAD_SORT_TEXT: Record<LeadSortKey, string> = {
  created: "Created",
  next_follow_up: "Next follow-up",
  last_activity: "Last activity",
  stage: "Stage",
  expected_value: "Expected value",
};

/** Direction picked when the user switches to a sort key. */
export const LEAD_SORT_DEFAULT_DIR: Record<LeadSortKey, LeadSortDir> = {
  created: "desc",
  next_follow_up: "asc",
  last_activity: "desc",
  stage: "asc",
  expected_value: "desc",
};

export const DEFAULT_LEAD_FILTERS: LeadListFilters = {
  q: "",
  stages: [],
  owners: [],
  sources: [],
  industries: [],
  services: [],
  created: "all",
  moved: "all",
  followUp: "all",
  sort: "created",
  dir: "desc",
};

/** Select size in the lead detail header fields. */
export const LEAD_FIELD_SELECT_CLASS = "h-8 w-full min-w-40 rounded-lg";
/** Placeholder value for "no owner" in the owner select. */
export const LEAD_UNASSIGNED_VALUE = "unassigned";

/** Pill select trigger in the leads filter bar. */
/** Compact filter control (matches the CRM segmented controls). */
export const LEAD_FILTER_TRIGGER_CLASS = "h-8 w-auto min-w-32 rounded-lg text-xs";
