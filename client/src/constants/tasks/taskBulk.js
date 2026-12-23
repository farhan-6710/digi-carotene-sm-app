// How long the Undo button stays on the toast after a bulk change
export const UNDO_WINDOW_MS = 10_000;

// Due date picked for a whole batch ends the day, as a task made without a time does
export const BULK_DUE_END_OF_DAY = "7:00 PM";

export const BULK_ASSIGN_MODES = [
  { id: "replace", label: "Instead of others" },
  { id: "add", label: "With the others" },
];

export const BULK_DUE_MODES = [
  { id: "set", label: "To a date" },
  { id: "shift", label: "By some days" },
];

// What a popup asks for the whole selection
export const BULK_PICK_TITLES = {
  assignee: "Assign", reviewer: "Set the reviewer of", project: "Move to a project:", due: "Change the due date of",
};
