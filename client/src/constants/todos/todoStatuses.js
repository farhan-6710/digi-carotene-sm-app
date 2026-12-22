export const TODO_STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export const TODO_STATUS_DOT_CLASS = {
  pending: "bg-muted-foreground/50",
  in_progress: "bg-primary",
  completed: "bg-status-posted",
};

export const TODO_STATUS_OPTIONS = Object.entries(TODO_STATUS_LABELS).map(([value, label]) => ({ value, label }));
