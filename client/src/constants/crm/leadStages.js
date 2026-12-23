// Pipeline order (spec "Lead lifecycle"). Keys never change; labels are editable in CRM settings
export const LEAD_STAGES = [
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

export const DEFAULT_LEAD_STAGE = "new";

const DEFAULT_STAGE_LABELS = {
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

// Won, Lost and Junk are closed: no next follow-up required
export const CLOSED_STAGES = ["won", "lost", "junk"];

// Lost reason required
export const LOST_STAGES = ["lost", "junk"];

// Expected monthly value required (Proposal Sent onward)
export const VALUE_REQUIRED_STAGES = [
  "proposal_sent",
  "negotiation",
  "won",
];

// Hidden on the board until "Show closed" is on
export const BOARD_HIDDEN_STAGES = ["lost", "junk"];

// Stages counted as "qualified" in source performance (Qualified or later, excluding Lost/Junk)
export const QUALIFIED_STAGES = [
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
];

const DEFAULT_STAGE_PROBABILITY = {
  new: 5,
  attempting: 10,
  contacted: 20,
  nurture: 15,
  qualified: 40,
  meeting: 55,
  proposal_sent: 75,
  negotiation: 90,
  won: 100,
  lost: 0,
  junk: 0,
};

export const DEFAULT_STAGE_CONFIG = LEAD_STAGES.map((key) => ({
  key,
  label: DEFAULT_STAGE_LABELS[key],
  visible: !BOARD_HIDDEN_STAGES.includes(key),
  probability: DEFAULT_STAGE_PROBABILITY[key],
}));

export const LEAD_STATUS_STAGES = {
  active: ["new", "attempting", "contacted", "nurture", "qualified", "meeting", "proposal_sent", "negotiation"],
  won: ["won"],
  lost: ["lost", "junk"],
  all: [],
};

// What "Likely" means next to a value
export const LIKELY_TEXT = "Likely: the value times the win chance of each stage";

// Board value cards: which open stages add up in each
export const BOARD_SUMMARY_GROUPS = [
  { label: "All open leads", stages: LEAD_STATUS_STAGES.active },
  { label: "Early stage", stages: ["new", "attempting", "contacted", "nurture", "qualified"] },
  { label: "Meeting", stages: ["meeting"] },
  { label: "Proposal", stages: ["proposal_sent", "negotiation"] },
];
