export const TASK_PRIORITIES = ["low", "medium", "high"];

export const TASK_PRIORITY_LABELS = { low: "Low", medium: "Medium", high: "High" };

export const TASK_PRIORITY_OPTIONS = TASK_PRIORITIES.map((priority) => ({
  value: priority,
  label: TASK_PRIORITY_LABELS[priority],
}));
