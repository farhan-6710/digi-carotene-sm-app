// URL query keys for the leads list and board. Filters live in the URL so views can be shared
export const LEAD_PARAM = {
  SEARCH: "q",
  STAGE: "stage",
  OWNER: "owner",
  SOURCE: "source",
  INDUSTRY: "industry",
  SERVICE: "service",
  CREATED: "created",
  MOVED: "moved",
  REACHED: "reached",
  BECAME: "became",
  BECAME_IN: "became_in",
  FOLLOW_UP: "followUp",
  STARRED: "starred",
  SORT: "sort",
  DIR: "dir",
  CLOSED: "closed",
  DELETED: "deleted",
  PAGE: "page",
  BOARD_STAGE: "column",
};

// Not part of a saved view, because they are not filters
export const LEAD_NON_FILTER_PARAMS = [LEAD_PARAM.DELETED, LEAD_PARAM.CLOSED, LEAD_PARAM.PAGE, LEAD_PARAM.BOARD_STAGE];

export const OWNER_ME = "me";

// In the source filter: leads without a source
export const LEAD_NO_SOURCE = "none";

export const LEAD_DATE_PRESETS = [
  "all",
  "today",
  "this_week",
  "this_month",
  "last_30_days",
];

export const LEAD_DATE_PRESET_LABELS = {
  all: "All time",
  today: "Today",
  this_week: "This week",
  this_month: "This month",
  last_30_days: "Last 30 days",
};

export const LEAD_FOLLOW_UP_FILTER_OPTIONS = [
  "all",
  "overdue",
  "today",
  "upcoming",
  "none",
];

export const LEAD_FOLLOW_UP_FILTER_TEXT = {
  all: "Any",
  overdue: "Late",
  today: "Due today",
  upcoming: "Upcoming",
  none: "No next step",
};

export const LEAD_SORT_KEYS = [
  "created",
  "next_follow_up",
  "last_activity",
  "stage",
  "expected_value",
];

export const LEAD_SORT_TEXT = {
  created: "Created",
  next_follow_up: "Next follow-up",
  last_activity: "Last activity",
  stage: "Stage",
  expected_value: "Deal value",
};

// Direction picked when the user switches to a sort key
export const LEAD_SORT_DEFAULT_DIR = {
  created: "desc",
  next_follow_up: "asc",
  last_activity: "desc",
  stage: "asc",
  expected_value: "desc",
};

export const DEFAULT_LEAD_FILTERS = {
  q: "",
  stages: [],
  owners: [],
  sources: [],
  industries: [],
  services: [],
  created: "all",
  moved: "all",
  reached: "",
  became: [],
  becameIn: "all",
  followUp: "all",
  starred: false,
  sort: "created",
  dir: "desc",
};

// Placeholder value for "no owner" in the owner select
export const LEAD_UNASSIGNED_VALUE = "unassigned";

// What the toast says after a bulk action: "Moved 3 leads."
export const BULK_ACTION_VERBS = {
  stage: "Moved",
  owner: "Reassigned",
  tag: "Tagged",
  delete: "Deleted",
  restore: "Restored",
};
