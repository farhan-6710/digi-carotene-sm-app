import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTasksForClient } from "@/services/tasks/taskPagesService";
import { useFetch } from "@/hooks/shared/useFetch";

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
