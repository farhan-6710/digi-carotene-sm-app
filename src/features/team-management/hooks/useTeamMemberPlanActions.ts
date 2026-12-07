import { useCallback } from "react";

import type { TeamMemberActionsOptions } from "@/features/team-management/types/types";
import {
  assignMemberToProductionPlan,
  endProductionPlanAssignment,
} from "@/services/production/productionPlanTeamMembersService";
import { useAsyncAction } from "@/shared/hooks/useAsyncAction";

/** Assign a member to production plans or end one of their plan seats. */
export function useTeamMemberPlanActions({ memberId, reload, setError }: TeamMemberActionsOptions) {
  const { isRunning, run } = useAsyncAction(setError);

  const assignPlan = useCallback(
    async (planIds: string[]) => {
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
    async (assignmentId: string) => {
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
