// The five blocks of a lead in StatusLabel: New, Contacted, Qualified, Proposal, Won. Lost and junk have no blocks
export const LEAD_STEPS = {
  new: { steps: 5, done: 1 },
  attempting: { steps: 5, done: 1, isWaiting: true },
  contacted: { steps: 5, done: 2 },
  nurture: { steps: 5, done: 2, isWaiting: true },
  qualified: { steps: 5, done: 3 },
  meeting: { steps: 5, done: 3, isWaiting: true },
  proposal_sent: { steps: 5, done: 4, isWaiting: true },
  negotiation: { steps: 5, done: 4, isWaiting: true },
  won: { steps: 5, done: 5 },
  lost: {},
  junk: {},
};
