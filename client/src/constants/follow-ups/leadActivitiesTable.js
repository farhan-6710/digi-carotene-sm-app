export const ACTIVITY_KIND_LABELS = {
  task: "Task",
  meeting: "Meeting",
  call: "Call",
};

export const ACTIVITY_KIND_OPTIONS = [
  { value: "all", label: "All" },
  { value: "task", label: "Tasks" },
  { value: "call", label: "Calls" },
  { value: "meeting", label: "Meetings" },
];

export const ACTIVITY_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "done", label: "Done" },
];

export const ACTIVITIES_TABLE = {
  gridClass: "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,0.6fr)_minmax(0,1.3fr)_minmax(0,0.8fr)]",
  columns: [{ label: "Activity" }, { label: "Lead" }, { label: "Type" }, { label: "Date" }, { label: "Status" }],
};
