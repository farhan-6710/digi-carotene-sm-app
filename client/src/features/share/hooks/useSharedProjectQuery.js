import { useCallback } from "react";

import { fetchSharedProject } from "@/services/share/shareService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useSharedProjectQuery(token) {
  const load = useCallback(async () => {
    if (!token) return null;
    return fetchSharedProject(token);
  }, [token]);

  const { data, isLoading, error, reload } = useFetch(load, null);

  return { view: data, isLoading, error, reload };
}
