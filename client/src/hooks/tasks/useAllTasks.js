import { useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { fetchTasks } from "@/services/tasks/tasksService";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// The tasks of the All tasks page, project pages and the Work panel. Loads them again when a task changes somewhere else
export function useAllTasks() {
  const queryClient = useQueryClient();
  useTaskRealtime({ onTaskChange: () => refreshTasks(queryClient) });

  return useQuery({ queryKey: QUERY_KEYS.ALL_TASKS, queryFn: fetchTasks });
}
