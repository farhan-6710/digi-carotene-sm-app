import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";

// The signed-in team member and what their role allows on production plans, for getTeamPlanAccess and getWaitingPlans
export function usePlanPerson() {
  const { teamMemberId } = useAuth();
  const { can } = usePermission();

  return {
    memberId: teamMemberId,
    isApprover: can("productionPlans.approve"),
    canEditContents: can("productionPlans.contents"),
    canAddPosts: can("posts.create"),
    canOpenPosts: can("posts.read"),
  };
}
