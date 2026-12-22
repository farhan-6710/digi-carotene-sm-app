import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchTasksForClient } from "@/services/tasks/tasksService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useClientTasksQuery() {
  const { clientId } = useAuth();

  const load = useCallback(
    () => fetchTasksForClient(clientId),
    [clientId],
  );

  const { data, isLoading, error, setError, reload } = useFetch(load, []);

  return {
    tasks: data,
    isLoading,
    error,
    setError,
    reload,
  };
}
