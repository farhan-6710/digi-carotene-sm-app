import { useAuth } from "@/hooks/auth/useAuth";
import { useDraftPlanContent } from "@/hooks/production-plans/useDraftPlanContent";
import { useMoveContentsToPosts } from "@/hooks/production-plans/useMoveContentsToPosts";
import { usePlanContentActions } from "@/hooks/production-plans/usePlanContentActions";
import { useProductionPlanDetailQuery } from "@/hooks/production-plans/useProductionPlanDetailQuery";
import { useProductionPlanDialog } from "@/hooks/production-plans/useProductionPlanDialog";
import {
  canEditManagerOrClientApproval,
  canEditShootCompleted,
  canEditShootInchargeApproval,
} from "@/utils/production-plans/contentApprovalUtils";
import { canGenerateShareLink } from "@/utils/share/shareAccess";
import { usePermissions } from "@/hooks/shared/usePermissions";

/** Data, permissions, content actions and dialogs for the production plan detail page. */
export function useProductionPlanDetailPage(planId) {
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
