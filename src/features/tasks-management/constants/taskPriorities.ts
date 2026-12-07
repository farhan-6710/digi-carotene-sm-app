export const TASK_PRIORITIES = ["low", "medium", "high"] as const;

export const TASK_PRIORITY_LABELS: Record<(typeof TASK_PRIORITIES)[number], string> =
  {
    low: "Low",
    medium: "Medium",
    high: "High",
  };

/** Badge colours by priority (high stands out, low is muted). */
export const TASK_PRIORITY_BADGE_CLASS: Record<(typeof TASK_PRIORITIES)[number], string> = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-primary/10 text-primary",
  low: "bg-muted text-muted-foreground",
};
