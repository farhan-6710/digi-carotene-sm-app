// Ready-made views of the All tasks page, next to the buttons above the list. "me" is whoever opens it
export const READY_MADE_TASK_VIEWS = [
  { id: "by_person", name: "Who has how much", query: "group=assignee" },
  { id: "raised_by_me", name: "Raised by me", query: "tab=raised_by_me" },
  { id: "raised_for_me", name: "Assigned to me or followed by me", query: "tab=raised_for_me" },
  { id: "due_week", name: "Due this week", query: "due=this_week" },
  { id: "no_reviewer", name: "Without a reviewer", query: "reviewer=none" },
  { id: "recently_done", name: "Recently done", query: "status=done&sort=updated&group=none" },
];

// A saved view remembers its page: "my" or "all"
export const VIEW_PAGE_PARAM = "page";

// Opening a task is not part of a view
export const VIEW_EXCLUDED_PARAMS = ["task"];

// Views from before the list was grouped by due date do not name their group. They were made with this one
export const OLD_VIEW_GROUP = "status";
