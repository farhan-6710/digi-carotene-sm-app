const TEAM_TODO_STATUSES = [
  "pending",
  "in_progress",
  "completed",
];

export const TEAM_TODO_STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export const TEAM_TODO_STATUS_DOT_CLASS = {
  pending: "bg-muted-foreground/50",
  in_progress: "bg-primary",
  completed: "bg-status-posted",
};

export const TEAM_TODO_STATUS_OPTIONS = TEAM_TODO_STATUSES.map((status) => ({
  value: status,
  label: TEAM_TODO_STATUS_LABELS[status],
}));
