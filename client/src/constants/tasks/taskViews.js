// Ready-made views of the All tasks page, next to the buttons above the list. "me" is whoever opens it
export const READY_MADE_TASK_VIEWS = [
  { id: "by_person", name: "By assignee", query: "group=assignee" },
  { id: "raised_by_me", name: "Created by me", query: "tab=raised_by_me" },
  { id: "raised_for_me", name: "Assigned or followed", query: "tab=raised_for_me" },
  { id: "due_week", name: "Due this week", query: "due=this_week" },
  { id: "no_reviewer", name: "No reviewer", query: "reviewer=none" },
  { id: "recently_done", name: "Recently done", query: "status=done&sort=updated&group=none" },
];
