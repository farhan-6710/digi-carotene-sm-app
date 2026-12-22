export const LEAD_STATUS_STAGES = {
  active: ["new", "attempting", "contacted", "nurture", "qualified", "meeting", "proposal_sent", "negotiation"],
  won: ["won"],
  lost: ["lost", "junk"],
  all: [],
};

/** Board value cards: which open stages add up in each. */
export const BOARD_SUMMARY_GROUPS = [
  { label: "Early stage", stages: ["new", "attempting", "contacted", "nurture", "qualified"] },
  { label: "Meetings", stages: ["meeting"] },
  { label: "Proposals", stages: ["proposal_sent", "negotiation"] },
];
