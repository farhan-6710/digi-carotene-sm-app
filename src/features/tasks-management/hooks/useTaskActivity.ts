import { useCallback } from "react";

import type { TaskActivity } from "@/features/tasks-management/types/taskDrawer";
import { fetchTaskActivity } from "@/services/tasks/taskDrawerService";
import { useFetch } from "@/shared/hooks/useFetch";

const NO_ENTRIES: TaskActivity[] = [];

/** Reloads when the task changes (`version`). */
export function useTaskActivity(taskId: string, version: number) {
  const load = useCallback(() => {
    void version;
    return fetchTaskActivity(taskId);
  }, [taskId, version]);
  const { data: entries, isLoading, error } = useFetch(load, NO_ENTRIES);

  return { entries, isLoading, error };
}
