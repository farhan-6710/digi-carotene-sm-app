import type { LeadColumnId } from "@/features/crm/types/leadListTypes";

/** Display order in the table. "name" is always shown. */
export const LEAD_COLUMN_IDS: LeadColumnId[] = [
  "name",
  "company",
  "phone",
  "email",
  "stage",
  "owner",
  "next_follow_up",
  "last_activity",
  "source",
  "industry",
  "score",
  "created",
];

export const DEFAULT_LEAD_COLUMNS: LeadColumnId[] = [
  "name",
  "company",
  "phone",
  "stage",
  "owner",
  "next_follow_up",
  "last_activity",
  "source",
  "created",
];

export const LEAD_COLUMN_LABELS: Record<LeadColumnId, string> = {
  name: "Name",
  company: "Company",
  phone: "Phone",
  email: "Email",
  stage: "Stage",
  owner: "Owner",
  next_follow_up: "Next follow-up",
  last_activity: "Last activity",
  source: "Source",
  industry: "Industry",
  score: "Score",
  created: "Created",
};

/** CSS grid track per column. */
export const LEAD_COLUMN_TRACKS: Record<LeadColumnId, string> = {
  name: "minmax(0,1.2fr)",
  company: "minmax(0,1fr)",
  phone: "minmax(0,0.95fr)",
  email: "minmax(0,1.2fr)",
  stage: "minmax(0,0.9fr)",
  owner: "minmax(0,1fr)",
  next_follow_up: "minmax(0,1fr)",
  last_activity: "minmax(0,0.85fr)",
  source: "minmax(0,0.8fr)",
  industry: "minmax(0,0.8fr)",
  score: "minmax(0,0.45fr)",
  created: "minmax(0,0.75fr)",
};

/** Column chooser options (Name is always on). */
export const LEAD_COLUMN_CHOOSER_OPTIONS = LEAD_COLUMN_IDS.filter((id) => id !== "name").map((id) => ({
  value: id,
  label: LEAD_COLUMN_LABELS[id],
}));

export const LEAD_SELECT_TRACK = "2.5rem";
export const LEAD_ACTIONS_TRACK = "3rem";
/** Table needs this width per visible column before it scrolls sideways. */
export const LEAD_COLUMN_MIN_PX = 120;
