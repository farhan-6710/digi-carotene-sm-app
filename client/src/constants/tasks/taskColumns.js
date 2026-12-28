// Display order. "title" is always shown
export const TASK_COLUMN_IDS = [
  "key", "title", "project", "raised_by", "assignees", "priority", "due", "status", "updated",
];

// Without its own column, the project stands under the title
export const DEFAULT_TASK_COLUMNS = ["title", "assignees", "priority", "due", "status"];

export const TASK_COLUMN_LABELS = {
  key: "Key",
  title: "Task",
  project: "Project",
  raised_by: "Created by",
  assignees: "Assignee",
  priority: "Priority",
  due: "Due date",
  status: "Status",
  updated: "Updated",
};

// CSS grid track per column
export const TASK_COLUMN_TRACKS = {
  key: "5rem",
  title: "minmax(12rem,2.2fr)",
  project: "minmax(0,1fr)",
  raised_by: "minmax(0,0.85fr)",
  assignees: "minmax(0,0.9fr)",
  priority: "minmax(4.5rem,0.5fr)",
  due: "minmax(0,1fr)",
  status: "minmax(10rem,1fr)",
  updated: "minmax(0,0.7fr)",
};

export const TASK_COLUMN_CHOOSER_OPTIONS = TASK_COLUMN_IDS.filter((id) => id !== "title").map((id) => ({
  value: id,
  label: TASK_COLUMN_LABELS[id],
}));

export const TASK_COLUMNS_STORAGE_KEY = "tasks.list.columns";
export const TASK_SELECT_TRACK = "1.25rem";
export const TASK_ACTIONS_TRACK = "2.25rem";
// The table needs this width per visible column before it scrolls sideways
export const TASK_COLUMN_MIN_PX = 120;
