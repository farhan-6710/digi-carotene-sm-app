import type { TaskColumnId } from "@/features/tasks-management/types/taskList";

/** Display order. "title" is always shown. */
export const TASK_COLUMN_IDS: TaskColumnId[] = [
  "key", "title", "project", "raised_by", "assignees", "priority", "due", "status", "updated",
];

export const DEFAULT_TASK_COLUMNS: TaskColumnId[] = [
  "title", "project", "raised_by", "assignees", "priority", "due", "status",
];

export const TASK_COLUMN_LABELS: Record<TaskColumnId, string> = {
  key: "Key",
  title: "Title",
  project: "Project",
  raised_by: "Raised by",
  assignees: "Assignees",
  priority: "Priority",
  due: "Due",
  status: "Status",
  updated: "Updated",
};

/** CSS grid track per column. */
export const TASK_COLUMN_TRACKS: Record<TaskColumnId, string> = {
  key: "5rem",
  title: "minmax(12rem,1.6fr)",
  project: "minmax(0,1fr)",
  raised_by: "minmax(0,0.85fr)",
  assignees: "minmax(0,0.9fr)",
  priority: "minmax(5.5rem,0.55fr)",
  due: "minmax(0,1fr)",
  status: "minmax(0,0.75fr)",
  updated: "minmax(0,0.7fr)",
};

export const TASK_COLUMN_CHOOSER_OPTIONS = TASK_COLUMN_IDS.filter((id) => id !== "title").map((id) => ({
  value: id,
  label: TASK_COLUMN_LABELS[id],
}));

export const TASK_COLUMNS_STORAGE_KEY = "tasks.list.columns";
export const TASK_SELECT_TRACK = "2.5rem";
export const TASK_ACTIONS_TRACK = "5rem";
/** The table needs this width per visible column before it scrolls sideways. */
export const TASK_COLUMN_MIN_PX = 120;
