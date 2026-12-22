import { useCallback } from "react";

import {
  assignMemberToProductionPlan,
  endProductionPlanAssignment,
} from "@/services/production-plans/productionPlanTeamMembersService";
import { useAsyncAction } from "@/hooks/shared/useAsyncAction";

/** Assign a member to production plans or end one of their plan seats. */
export function useTeamMemberPlanActions({ memberId, reload, setError }) {
  const { isRunning, run } = useAsyncAction(setError);

  const assignPlan = useCallback(
    async (planIds) => {
      if (!memberId || planIds.length === 0) return;
      await run(
        async () => {
          try {
            for (const planId of planIds) {
              await assignMemberToProductionPlan(memberId, planId);
            }
          } finally {
            // Reload on failure too: earlier plans in the list may already be assigned.
            await reload();
          }
          return planIds.length > 1 ? `${planIds.length} plans assigned successfully.` : "Plan assigned successfully.";
        },
        { errorMessage: "Failed to assign plan." },
      );
    },
    [memberId, reload, run],
  );

  const endAssignment = useCallback(
    async (assignmentId) => {
      await run(
        async () => {
          await endProductionPlanAssignment(assignmentId);
          await reload();
          return "Plan assignment ended successfully.";
        },
        { errorMessage: "Failed to end assignment." },
      );
    },
    [reload, run],
  );

  return { isSaving: isRunning, assignPlan, endAssignment };
}
