import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchProductionPlanItems } from "@/services/production-plans/productionPlanItemsService";
import { fetchProductionPlanById } from "@/services/production-plans/productionPlansService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = { plan: null, contents: [] };

export function useClientProductionPlanDetailQuery(planId) {
  const { clientId } = useAuth();

  const load = useCallback(async () => {
    if (!planId || !clientId) return EMPTY;
    const plan = await fetchProductionPlanById(planId);
    if (!plan || plan.client_id !== clientId) return EMPTY;
    return {
      plan,
      contents: await fetchProductionPlanItems(planId),
    };
  }, [planId, clientId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    plan: data.plan,
    contents: data.contents,
    isLoading,
    error,
    setError,
    reload,
  };
}
