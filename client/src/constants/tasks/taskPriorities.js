export const TASK_PRIORITIES = ["low", "medium", "high"];

export const TASK_PRIORITY_LABELS =
  {
    low: "Low",
    medium: "Medium",
    high: "High",
  };

// Badge colours by priority (high stands out, low is muted)
export const TASK_PRIORITY_BADGE_CLASS = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-secondary text-secondary-foreground",
  low: "bg-muted text-muted-foreground",
};
