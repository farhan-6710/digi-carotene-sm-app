// Texts, column widths and columns of the tasks in the client portal
export const CLIENT_TASKS_TABLE = {
  title: "Your tasks",
  description: "Tasks where your brand was included. Open a task to review details and chat with the team.",
  emptyMessage: "No tasks for your brand yet.",
  gridClass:
    "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(0,0.55fr)_minmax(0,1fr)_minmax(0,0.6fr)]",
  columns: [
    { label: "TITLE" },
    { label: "PROJECT" },
    { label: "RAISED BY" },
    { label: "ASSIGNED TO" },
    { label: "PRIORITY" },
    { label: "ETA" },
    { label: "STATUS" },
  ],
};
