import {
  TASK_ACTIONS_TRACK,
  TASK_COLUMN_IDS,
  TASK_COLUMN_LABELS,
  TASK_COLUMN_TRACKS,
  TASK_SELECT_TRACK,
} from "@/constants/tasks/taskColumns";

// The widths of the shown columns
export function taskGridStyle(columns, selectable) {
  const tracks = [
    ...(selectable ? [TASK_SELECT_TRACK] : []),
    ...columns.map((column) => TASK_COLUMN_TRACKS[column]),
    TASK_ACTIONS_TRACK,
  ];
  return { gridTemplateColumns: tracks.join(" ") };
}

export const taskColumnHeaders = (columns) => [
  ...columns.map((column) => ({ id: column, label: TASK_COLUMN_LABELS[column].toUpperCase() })),
  { id: "actions", label: "ACTIONS", align: "right" },
];

// Keeps Title, and the display order of the chooser, whatever was ticked
export const withTitleColumn = (picked) =>
  TASK_COLUMN_IDS.filter((id) => id === "title" || picked.includes(id));
