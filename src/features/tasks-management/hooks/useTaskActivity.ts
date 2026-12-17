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

  // `version` changes make a new load, so keep the list on screen while it reloads.
  return { entries, isLoading: isLoading && entries.length === 0, error };
}
