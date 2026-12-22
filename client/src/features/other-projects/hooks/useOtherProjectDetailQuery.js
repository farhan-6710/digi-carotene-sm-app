import { useCallback } from "react";

import { fetchOtherProjectById } from "@/services/projects/otherProjectsService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useOtherProjectDetailQuery(projectId) {
  const load = useCallback(async () => {
    if (!projectId) return null;
    return fetchOtherProjectById(projectId);
  }, [projectId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, null);

  return { project: data, isLoading, error, setError, reload };
}
