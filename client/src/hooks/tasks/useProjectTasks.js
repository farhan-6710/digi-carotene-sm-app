import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchProjectTasks } from "@/services/tasks/tasksService";

// The tasks of one project, for its page. Nothing is loaded for a role that may not read tasks
export function useProjectTasks(projectId) {
  const { can } = usePermission();

  return useQuery({
    queryKey: QUERY_KEYS.PROJECT_TASKS(projectId),
    queryFn: () => fetchProjectTasks(projectId),
    enabled: can("tasks.read"),
  });
}
