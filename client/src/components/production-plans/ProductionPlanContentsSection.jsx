import { useState } from "react";

import { MoveContentsToProjectDialog } from "@/components/production-plans/MoveContentsToProjectDialog";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { useAuth } from "@/hooks/auth/useAuth";
import { useContentSelection } from "@/hooks/production-plans/useContentSelection";
import { usePlanContentActions } from "@/hooks/production-plans/usePlanContentActions";
import { usePermissions } from "@/hooks/shared/usePermissions";
import {
  canEditManagerOrClientApproval,
  canEditShootCompleted,
  canEditShootInchargeApproval,
} from "@/utils/production-plans/contentApprovalUtils";

// The contents of a plan for the team: edit, approve, duplicate, delete, and move them to the postings calendar.
// Whoever may open the plan may edit its contents. draft: the new content that is not saved yet
export function ProductionPlanContentsSection({ plan, draft }) {
  const { can } = usePermissions();
  const { teamRole, teamMemberId } = useAuth();
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const selection = useContentSelection(plan.contents);
  const { saveContent, duplicateContent, deleteContent } = usePlanContentActions({
    planId: plan.id,
    isDraftId: draft.isDraftId,
    discardDraft: draft.discardDraft,
  });

  return (
    <>
      <ProductionPlanContentsList
        contents={plan.contents}
        canEdit
        canEditManagerApproval={canEditManagerOrClientApproval(teamRole)}
        canEditShootInchargeApproval={canEditShootInchargeApproval(teamRole, teamMemberId, plan)}
        canEditClientApproval={canEditManagerOrClientApproval(teamRole)}
        canEditShootCompleted={canEditShootCompleted(teamRole, teamMemberId, plan)}
        canMoveToPosts={can("posts.create")}
        selectedContentIds={selection.selectedIds}
        onToggleContentSelected={selection.toggleContentSelected}
        onToggleSelectAllEligible={selection.toggleSelectAllEligible}
        onOpenMoveTo={() => setIsMoveOpen(true)}
        draftContent={draft.draftContent}
        draftFocusKey={draft.draftFocusKey}
        onSave={saveContent}
        onDuplicate={duplicateContent}
        onDelete={deleteContent}
        onDiscardDraft={draft.discardDraft}
      />

      <MoveContentsToProjectDialog
        clientId={plan.client_id}
        contentIds={selection.selectedIds}
        open={isMoveOpen}
        onOpenChange={setIsMoveOpen}
        onMoved={selection.clearSelection}
      />
    </>
  );
}
