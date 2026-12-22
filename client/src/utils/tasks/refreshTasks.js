import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASKS_CHANGED_EVENT } from "@/constants/tasks/taskEvents";

// After a task has changed: load every list of tasks again. The event does the same for the parts that still read
// straight from Supabase, such as the subtasks on the task page. Done when the lists on the screen are loaded again
export function refreshTasks(queryClient) {
  window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
  return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
}
