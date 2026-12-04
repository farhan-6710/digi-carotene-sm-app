import { Columns3, List } from "lucide-react";

import type {
  CrmUserPreferences,
  LeadDatePreset,
  LeadFollowUpFilter,
  LeadListFilters,
  LeadSortDir,
  LeadSortKey,
  LeadSystemView,
} from "@/features/crm/types/types";

/** URL query keys for the leads list/board. Filters live in the URL so views can be shared. */
export const LEAD_PARAM = {
  VIEW: "view",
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
export const LEAD_NON_FILTER_PARAMS: string[] = [LEAD_PARAM.VIEW, LEAD_PARAM.DELETED];

export const OWNER_ME = "me";

export const LEADS_VIEW_OPTIONS = [
  { view: "list", label: "List", Icon: List },
  { view: "board", label: "Board", Icon: Columns3 },
] as const;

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

const OPEN_STAGE_PARAM = "new,attempting,contacted,nurture,qualified,meeting,proposal_sent,negotiation";

export const LEAD_SYSTEM_VIEWS: LeadSystemView[] = [
  { id: "my_open", name: "My open leads", query: `owner=me&stage=${OPEN_STAGE_PARAM}` },
  { id: "new", name: "New (uncontacted)", query: "stage=new" },
  { id: "overdue", name: "Overdue follow-ups", query: "followUp=overdue&sort=next_follow_up&dir=asc" },
  { id: "won_month", name: "Won this month", query: "stage=won&moved=this_month" },
];

export const LEADS_DELETED_RESTORE_DAYS = 30;

/** Matches the column defaults in migration 104 (used before the user has a row). */
export const DEFAULT_CRM_USER_PREFERENCES: CrmUserPreferences = {
  lead_columns: [],
  leads_view: "list",
  follow_up_reminders: true,
  overdue_digest: true,
  new_lead_assigned: true,
  email_reminders: false,
};
