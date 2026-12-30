// The buttons above All tasks. Each sets a status and a due filter together. A board has a column for every status,
// so there only "All" and "Late" are left
export const ALL_TASKS_QUICK_VIEWS = [
  { id: "open", label: "Open", boardLabel: "All", status: "", due: "", emptyMessage: "No open tasks. Add one with the button above." },
  { id: "late", label: "Late", boardLabel: "Late", status: "", due: "overdue", emptyMessage: "Nothing is late." },
  { id: "in_review", label: "In review", status: "in_review", due: "", emptyMessage: "No task waits for a review." },
  { id: "waiting", label: "Waiting on client", status: "waiting_on_client", due: "", emptyMessage: "No task waits for a client." },
];

// When the filters leave nothing
export const NO_MATCH_MESSAGE = "No tasks match these filters.";

// When a button of My tasks has nothing to show
export const MY_TASKS_EMPTY_MESSAGES = {
  "": "No open tasks. You are all caught up.",
  reviews: "Nothing waits for your review.",
  late: "Nothing is late.",
  followed: "No task that you follow is late.",
};
