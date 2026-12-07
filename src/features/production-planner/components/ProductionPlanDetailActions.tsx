import { Pencil, Plus } from "lucide-react";

import type { ProductionPlanDetailActionsProps } from "@/features/production-planner/types/detail";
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
}: ProductionPlanDetailActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {canEditPlan ? (
        <Button type="button" variant="outline" className="rounded-full" onClick={onEditPlan}>
          <Pencil className="mr-2 size-4" />
          Edit Plan
        </Button>
      ) : null}
      <ShareLinkButton canShare={canShare} onCopy={() => copyProductionPlanShareLink(plan.id)} />
      {canAddContent ? (
        <Button onClick={onAddContent} className="cursor-pointer rounded-full shadow-sm">
          <Plus className="mr-2 size-4" />
          Add Content
        </Button>
      ) : null}
    </div>
  );
}
