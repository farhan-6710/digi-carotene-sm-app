// The four blocks of a post in StatusLabel: Editing, Approval, Scheduled, Posted
export const POST_STEPS = {
  editing: { steps: 4, done: 1 },
  sent_for_approval: { steps: 4, done: 1, isWaiting: true },
  changes_suggested: { steps: 4, done: 1 },
  approved: { steps: 4, done: 2 },
  scheduled: { steps: 4, done: 3 },
  posted: { steps: 4, done: 4 },
};
