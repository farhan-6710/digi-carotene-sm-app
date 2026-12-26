import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTasks } from "@/services/tasks/tasksService";

// The tasks of the All tasks page and project pages. Nothing is loaded for a role that may not read tasks
export function useAllTasks() {
  const { can } = usePermission();

  return useQuery({ queryKey: QUERY_KEYS.ALL_TASKS, queryFn: fetchTasks, enabled: can("tasks.read") });
}
