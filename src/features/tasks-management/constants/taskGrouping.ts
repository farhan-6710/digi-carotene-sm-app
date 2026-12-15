import type { TaskDueBucket, TaskGroupId } from "@/features/tasks-management/types/taskList";

export const TASK_GROUPS = ["status", "assignee", "project", "priority", "due", "none"] as const;
export const TASK_GROUP_PARAM = "group";
export const DEFAULT_TASK_GROUP: TaskGroupId = "status";

export const TASK_GROUP_LABELS: Record<TaskGroupId, string> = {
  status: "Group: Status",
  assignee: "Group: Assignee",
  project: "Group: Project",
  priority: "Group: Priority",
  due: "Group: Due",
  none: "No grouping",
};

export const TASK_DUE_BUCKET_LABELS: Record<TaskDueBucket, string> = {
  overdue: "Overdue",
  today: "Today",
  tomorrow: "Tomorrow",
  this_week: "Later this week",
  next_week: "Next week",
  later: "Later",
  earlier: "Earlier (closed)",
  no_date: "No date",
};

export const TASK_DUE_BUCKETS = Object.keys(TASK_DUE_BUCKET_LABELS) as TaskDueBucket[];

export const UNASSIGNED_LABEL = "Unassigned";
export const NO_PROJECT_LABEL = "No project";
