// Columns and their widths (without and with the check box) of the lists of projects
export const PROJECTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(12rem,1.2fr)]",
  bulkGridClass:
    "grid-cols-[2.5rem_minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(12rem,1.2fr)]",
  columns: [
    { label: "Project" },
    { label: "Status" },
    { label: "Due date" },
    { label: "Manager" },
    { label: "Team" },
    { label: "Links" },
  ],
};

// Other projects have no links
export const OTHER_PROJECTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]",
  bulkGridClass: "grid-cols-[2.5rem_minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]",
  columns: PROJECTS_TABLE.columns.slice(0, 5),
};
