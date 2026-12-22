export const ASSIGNMENT_STRATEGY_LABELS = {
  round_robin: "Round-robin",
  fixed: "Fixed member",
};

export const ASSIGNMENT_STRATEGY_OPTIONS = Object.entries(ASSIGNMENT_STRATEGY_LABELS).map(
  ([value, label]) => ({ value, label }),
);
