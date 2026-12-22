import { Pencil, Plus } from "lucide-react";

import { ShareLinkButton } from "@/features/share/components/ShareLinkButton";
import { copyProductionPlanShareLink } from "@/services/share/shareLinkService";
import { Button } from "@/shared/ui/button";

export function ProductionPlanDetailActions({
  plan,
  canEditPlan,
  canAddContent,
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
      <ShareLinkButton canShare={canShare} onCopy={() => copyProductionPlanShareLink(plan.id)} />
      {canAddContent ? (
        <Button onClick={onAddContent}>
          <Plus className="mr-2 size-4" />
          Add Content
        </Button>
      ) : null}
    </div>
  );
}
