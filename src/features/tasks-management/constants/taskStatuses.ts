export const TASK_STATUSES = ["todo", "in_progress", "done"] as const;

export const TASK_STATUS_LABELS: Record<(typeof TASK_STATUSES)[number], string> =
  {
    todo: "To do",
    in_progress: "In progress",
    done: "Done",
  };
