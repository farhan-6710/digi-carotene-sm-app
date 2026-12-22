import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASKS_CHANGED_EVENT } from "@/constants/tasks/taskEvents";

// After a task has changed: load every list of tasks and the open task again. Done when what is on the screen is loaded
// again. The event does the same for the unread numbers, which still come straight from Supabase
export function refreshTasks(queryClient) {
  window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
  return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
}
