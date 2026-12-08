import type { LeadStage } from "@/features/crm/types/types";
import type { StageConfigItem } from "@/features/crm/types/settingsTypes";

/** Pipeline order (spec "Lead lifecycle"). Keys never change; labels are editable in CRM settings. */
export const LEAD_STAGES: LeadStage[] = [
  "new",
  "attempting",
  "contacted",
  "nurture",
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "junk",
];

export const DEFAULT_LEAD_STAGE: LeadStage = "new";

const DEFAULT_STAGE_LABELS: Record<LeadStage, string> = {
  new: "New",
  attempting: "Attempting",
  contacted: "Contacted",
  nurture: "Nurture",
  qualified: "Qualified",
  meeting: "Meeting",
  proposal_sent: "Proposal Sent",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
  junk: "Junk",
};

/** Won, Lost and Junk are closed: no next follow-up required. */
export const CLOSED_STAGES: LeadStage[] = ["won", "lost", "junk"];

/** Lost reason required. */
export const LOST_STAGES: LeadStage[] = ["lost", "junk"];

/** Expected monthly value required (Proposal Sent onward). */
export const VALUE_REQUIRED_STAGES: LeadStage[] = [
  "proposal_sent",
  "negotiation",
  "won",
];

/** Hidden on the board until "Show closed" is on. */
export const BOARD_HIDDEN_STAGES: LeadStage[] = ["lost", "junk"];

/** Stages counted as "qualified" in source performance (Qualified or later, excluding Lost/Junk). */
export const QUALIFIED_STAGES: LeadStage[] = [
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
];

/** Stages that imply a call or meeting already happened (E6-S4 prompt). */
export const CONTACT_IMPLIED_STAGES: LeadStage[] = [
  "contacted",
  "nurture",
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
];

export const STAGE_BADGE_CLASS: Record<LeadStage, string> = {
  new: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  attempting: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  contacted: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  nurture: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
  qualified: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  meeting: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  proposal_sent: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  negotiation: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  won: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  lost: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  junk: "bg-muted text-muted-foreground",
};

const DEFAULT_STAGE_PROBABILITY: Record<LeadStage, number> = {
  new: 5,
  attempting: 10,
  contacted: 15,
  nurture: 10,
  qualified: 25,
  meeting: 40,
  proposal_sent: 60,
  negotiation: 75,
  won: 100,
  lost: 0,
  junk: 0,
};

export const DEFAULT_STAGE_CONFIG: StageConfigItem[] = LEAD_STAGES.map((key) => ({
  key,
  label: DEFAULT_STAGE_LABELS[key],
  visible: !BOARD_HIDDEN_STAGES.includes(key),
  probability: DEFAULT_STAGE_PROBABILITY[key],
}));
