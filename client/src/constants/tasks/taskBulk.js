/** How long the Undo button stays on the toast after a bulk change. */
export const UNDO_WINDOW_MS = 10_000;

/** Due date picked for a whole batch ends the day, as a task made without a time does. */
export const BULK_DUE_END_OF_DAY = "7:00 PM";

export const BULK_ASSIGN_MODES = [
  { id: "replace", label: "Replace" },
  { id: "add", label: "Add" },
];

export const BULK_DUE_MODES = [
  { id: "set", label: "Set date" },
  { id: "shift", label: "Shift days" },
];

/** Bulk "More" menu: each opens one question for the whole selection. */
export const BULK_PICKS = [
  { kind: "assignee", label: "Change assignee…" },
  { kind: "reviewer", label: "Set reviewer…" },
  { kind: "due", label: "Change due date…" },
  { kind: "project", label: "Move to project…" },
];

export const BULK_PICK_TITLES = { assignee: "Assignee", reviewer: "Reviewer", project: "Project", due: "Due date" };

export const BULK_MENU_BUTTON_CLASS = "h-8 shrink-0 rounded-lg text-xs";
