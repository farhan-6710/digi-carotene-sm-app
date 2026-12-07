import { useAuth } from "@/features/auth/hooks/useAuth";
import { useDraftPlanContent } from "@/features/production-planner/hooks/useDraftPlanContent";
import { useMoveContentsToPosts } from "@/features/production-planner/hooks/useMoveContentsToPosts";
import { usePlanContentActions } from "@/features/production-planner/hooks/usePlanContentActions";
import { useProductionPlanDetailQuery } from "@/features/production-planner/hooks/useProductionPlanDetailQuery";
import { useProductionPlanDialog } from "@/features/production-planner/hooks/useProductionPlanDialog";
import {
  canEditManagerOrClientApproval,
  canEditShootCompleted,
  canEditShootInchargeApproval,
} from "@/features/production-planner/utils/contentApprovalUtils";
import { canGenerateShareLink } from "@/features/share/utils/shareAccess";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Data, permissions, content actions and dialogs for the production plan detail page. */
export function useProductionPlanDetailPage(planId: string) {
  const { can } = usePermissions();
  const { teamRole, teamMemberId } = useAuth();
  const query = useProductionPlanDetailQuery(planId);
  const { plan, contents, reload, setError } = query;
  const draft = useDraftPlanContent(planId);
  const planDialog = useProductionPlanDialog({ reload, setError });
  const canMoveToPosts = can("posts.create");
  const move = useMoveContentsToPosts({
    clientId: plan?.client_id ?? "",
    planShootDate: plan?.shoot_date ?? "",
    contents,
    enabled: canMoveToPosts,
    reload,
    setError,
  });
  const contentActions = usePlanContentActions({
    planId,
    isDraftId: draft.isDraftId,
    discardDraft: draft.discardDraft,
    reload,
    setError,
  });

  return {
    ...query,
    draft,
    planDialog,
    move,
    contentActions,
    canMoveToPosts,
    canEditPlan: can("productionPlans.update"),
    canShare: canGenerateShareLink(teamRole, teamMemberId, plan?.manager_id),
    canEditManagerApproval: canEditManagerOrClientApproval(teamRole),
    canEditShootInchargeApproval: canEditShootInchargeApproval(teamRole, teamMemberId, plan),
    canEditShootCompleted: canEditShootCompleted(teamRole, teamMemberId, plan),
  };
}
