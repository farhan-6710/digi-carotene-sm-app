import { Pencil, Plus } from "lucide-react";

import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { Button } from "@/components/ui/button";
import { buildSharedPlanPath } from "@/constants/routes/shareRoutes";
import { createPlanShareLink } from "@/services/share/shareService";

// Edit, share and "Add Content" at the top of a production plan
export function ProductionPlanDetailActions({
  plan,
  canEditPlan,
  canShare,
  onEditPlan,
  onAddContent,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {canEditPlan ? (
        <Button type="button" variant="outline" onClick={onEditPlan}>
          <Pencil className="mr-2 size-4" />
          Edit Plan
        </Button>
      ) : null}
      <ShareLinkButton
        canShare={canShare}
        createShareLink={() => createPlanShareLink(plan.id)}
        buildPath={buildSharedPlanPath}
      />
      <Button onClick={onAddContent}>
        <Plus className="mr-2 size-4" />
        Add Content
      </Button>
    </div>
  );
}
