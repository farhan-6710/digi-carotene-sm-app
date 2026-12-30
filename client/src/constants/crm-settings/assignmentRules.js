export const ASSIGNMENT_STRATEGY_LABELS = {
  round_robin: "Take turns",
  fixed: "Always the same person",
};

export const ASSIGNMENT_STRATEGY_OPTIONS = Object.entries(ASSIGNMENT_STRATEGY_LABELS).map(
  ([value, label]) => ({ value, label }),
);
