import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTasks } from "@/services/tasks/tasksService";

// The tasks of the All tasks page and project pages
export function useAllTasks() {
  return useQuery({ queryKey: QUERY_KEYS.ALL_TASKS, queryFn: fetchTasks });
}
