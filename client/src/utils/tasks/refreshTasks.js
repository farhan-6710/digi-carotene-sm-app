import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After a task has changed: load every list of tasks, their unread numbers and the open task again.
// Done when what is on the screen is loaded again
export function refreshTasks(queryClient) {
  return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
}
