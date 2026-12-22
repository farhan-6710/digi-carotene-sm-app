import { useCallback } from "react";

import { fetchDevProjectById } from "@/services/projects/devProjectsService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useDevProjectDetailQuery(projectId) {
  const load = useCallback(async () => {
    if (!projectId) return null;
    return fetchDevProjectById(projectId);
  }, [projectId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, null);

  return { project: data, isLoading, error, setError, reload };
}
