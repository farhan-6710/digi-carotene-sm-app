import { useCallback } from "react";

import { fetchTaskActivity } from "@/services/tasks/taskDrawerService";
import { useFetch } from "@/hooks/shared/useFetch";

const NO_ENTRIES = [];

/** Reloads when the task changes (`version`). */
export function useTaskActivity(taskId, version) {
  const load = useCallback(() => {
    void version;
    return fetchTaskActivity(taskId);
  }, [taskId, version]);
  const { data: entries, isLoading, error } = useFetch(load, NO_ENTRIES);

  // `version` changes make a new load, so keep the list on screen while it reloads.
  return { entries, isLoading: isLoading && entries.length === 0, error };
}
