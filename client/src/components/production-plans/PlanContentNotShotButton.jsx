import { Undo2 } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useUpdatePlanContent } from "@/hooks/production-plans/useUpdatePlanContent";
import { isShotContent } from "@/utils/production-plans/planContentStatus";

// "Not shot yet": takes "Shoot completed" back, as long as the content is not in the calendar
export function PlanContentNotShotButton({ content, access }) {
  const update = useUpdatePlanContent(content.id);
  if (!access.canCompleteShoot || !isShotContent(content)) return null;

  const markAsNotShot = () =>
    update.mutate({ data: { shoot_completed: false }, message: `"${content.item_name}" is not shot yet.` });

  return (
    <Button type="button" variant="outline" size="sm" disabled={update.isPending} onClick={markAsNotShot}>
      {update.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Undo2 aria-hidden="true" />}
      Not shot yet
    </Button>
  );
}
