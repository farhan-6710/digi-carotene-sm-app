// Column widths and columns of the projects in the client portal
export const CLIENT_PROJECTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.8fr)]",
  columns: [
    { label: "Project" },
    { label: "Kind" },
    { label: "Manager" },
    { label: "Social profiles" },
    { label: "Status" },
  ],
};

// Column widths and columns of the posts in the client portal
export const CLIENT_POSTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.6fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_minmax(0,1fr)]",
  columns: [{ label: "Post" }, { label: "Day" }, { label: "Platforms" }, { label: "Status" }],
};

// Column widths and columns of the production plans in the client portal
export const CLIENT_PRODUCTION_PLANS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.2fr)]",
  columns: [{ label: "Plan" }, { label: "Shoot date" }, { label: "Progress" }, { label: "Your approval" }, { label: "Deliverables" }],
};

// Column widths and columns of the tasks in the client portal
export const CLIENT_TASKS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)]",
  columns: [{ label: "Task" }, { label: "Project" }, { label: "Assignee" }, { label: "Due date" }, { label: "Status" }],
};
