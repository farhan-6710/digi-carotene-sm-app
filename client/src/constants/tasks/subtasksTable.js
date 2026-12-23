export const SUBTASKS_ROW_GRID_CLASS =
  "grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.55fr)_minmax(0,1fr)_minmax(0,0.6fr)_5rem]";

const subtasksColumns = [
  { label: "Title" },
  { label: "Raised by" },
  { label: "Assigned to" },
  { label: "Priority" },
  { label: "ETA" },
  { label: "Status" },
  { label: "Actions", align: "right" },
];

export const subtasksTable = {
  title: "Subtasks",
  description:
    "Break this task into smaller items. Anyone on the task can add a subtask.",
  gridClass: SUBTASKS_ROW_GRID_CLASS,
  columns: subtasksColumns,
  emptyMessage: "No subtasks yet.",
};
