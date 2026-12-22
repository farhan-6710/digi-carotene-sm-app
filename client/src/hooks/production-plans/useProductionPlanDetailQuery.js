import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchProductionPlanItems } from "@/services/production-plans/productionPlanItemsService";
import { fetchProductionPlanById } from "@/services/production-plans/productionPlansService";
import { fetchAssignedProductionPlanIds } from "@/services/production-plans/productionPlanScopeService";
import { useFetch } from "@/hooks/shared/useFetch";
import { can as canForRole } from "@/utils/shared/rbac";

const EMPTY = {
  plan: null,
  contents: [],
  canEditContent: false,
};

export function useProductionPlanDetailQuery(planId) {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(async () => {
    if (!planId) {
      return EMPTY;
    }

    const plan = await fetchProductionPlanById(planId);
    if (!plan) {
      return EMPTY;
    }

    const canManagePlans = canForRole(teamRole, "productionPlans.update");
    const assignedIds = teamMemberId
      ? await fetchAssignedProductionPlanIds(teamMemberId)
      : [];
    const isAssigned = assignedIds.includes(plan.id);

    if (!canManagePlans && !isAssigned) {
      return EMPTY;
    }

    const contents = await fetchProductionPlanItems(planId);

    return {
      plan,
      contents,
      canEditContent: canManagePlans || isAssigned,
    };
  }, [planId, teamMemberId, teamRole]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    plan: data.plan,
    contents: data.contents,
    canEditContent: data.canEditContent,
    isLoading,
    error,
    setError,
    reload,
  };
}
