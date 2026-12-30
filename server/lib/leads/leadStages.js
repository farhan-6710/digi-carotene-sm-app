// The stages of a lead. Their keys never change: leads and reports hold them. The app has the same list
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

export const CLOSED_STAGES = ["won", "lost", "junk"];
const LOST_STAGES = ["lost", "junk"];
const VALUE_STAGES = ["proposal_sent", "negotiation", "won"];

// An open lead needs a next follow-up
export const isOpenStage = (stage) => !CLOSED_STAGES.includes(stage);

// These stages need a lost reason
export const isLostStage = (stage) => LOST_STAGES.includes(stage);

// These stages need a deal value
export const needsDealValue = (stage) => VALUE_STAGES.includes(stage);
