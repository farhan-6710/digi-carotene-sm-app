// The four blocks of a task in StatusLabel: To do, In progress, In review, Done. A cancelled task has no blocks
export const TASK_STEPS = {
  todo: { steps: 4, done: 1 },
  in_progress: { steps: 4, done: 2 },
  in_review: { steps: 4, done: 2, isWaiting: true },
  waiting_on_client: { steps: 4, done: 1, isWaiting: true },
  blocked: { steps: 4, done: 1, isWaiting: true },
  done: { steps: 4, done: 4 },
  cancelled: {},
};

export const TASK_STEP_NAMES = ["To do", "In progress", "In review", "Done"];
