import { useCallback } from "react";

import { fetchTaskRef } from "@/services/tasks/taskDrawerService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useTaskRef(keyOrId: string) {
  const load = useCallback(() => (keyOrId ? fetchTaskRef(keyOrId) : Promise.resolve(null)), [keyOrId]);
  const { data: taskRef, isLoading, error } = useFetch(load, null);

  return { taskRef, isLoading, error };
}
