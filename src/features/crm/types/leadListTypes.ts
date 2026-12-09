import type { LeadStage } from "@/features/crm/types/types";

export type LeadDatePreset = "all" | "today" | "this_week" | "this_month" | "last_30_days";

export type LeadFollowUpFilter = "all" | "overdue" | "today" | "upcoming" | "none";

export type LeadSortKey = "created" | "next_follow_up" | "last_activity" | "stage" | "expected_value";

export type LeadSortDir = "asc" | "desc";

/** Everything the list/board filter bar holds; mirrored 1:1 in the URL query. */
export type LeadListFilters = {
  q: string;
  stages: LeadStage[];
  /** Team member ids; the token "me" means the viewer. */
  owners: string[];
  sources: string[];
  industries: string[];
  services: string[];
  created: LeadDatePreset;
  /** Stage changed within (used by "Won this month"). */
  moved: LeadDatePreset;
  followUp: LeadFollowUpFilter;
  sort: LeadSortKey;
  dir: LeadSortDir;
};

export type LeadColumnId =
  | "name"
  | "company"
  | "website"
  | "deal_value"
  | "phone"
  | "email"
  | "stage"
  | "owner"
  | "next_follow_up"
  | "last_activity"
  | "source"
  | "industry"
  | "created";

export type LeadSystemView = { id: string; name: string; query: string };
