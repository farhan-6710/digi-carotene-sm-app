import { useCallback } from "react";

import { fetchSharedProductionPlan } from "@/services/share/shareService";
import { useFetch } from "@/hooks/shared/useFetch";

export function useSharedPlanQuery(token) {
  const load = useCallback(async () => {
    if (!token) return null;
    return fetchSharedProductionPlan(token);
  }, [token]);

  const { data, isLoading, error, setError, reload } = useFetch(load, null);

  return { view: data, isLoading, error, setError, reload };
}
