import type { TaskSystemView } from "@/features/tasks-management/types/taskViews";

/** Ready-made views. Each is a URL query for the All tasks page; "me" means whoever opens it. */
export const TASK_SYSTEM_VIEWS: TaskSystemView[] = [
  { id: "my_open", name: "My open tasks", query: "assignee=me" },
  { id: "overdue", name: "Overdue (team)", query: "due=overdue" },
  { id: "due_week", name: "Due this week", query: "due=this_week" },
  { id: "waiting_client", name: "Waiting on client", query: "status=waiting_on_client" },
  { id: "no_reviewer", name: "No reviewer", query: "reviewer=none" },
  { id: "recently_done", name: "Recently completed", query: "status=done&sort=updated" },
];

/** Opening a task in the drawer is not part of a view. */
export const VIEW_EXCLUDED_PARAMS = ["task"];
