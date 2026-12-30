import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { CalendarPlus, Camera } from "lucide-react";

import { PlanPostDialog } from "@/components/production-plans/PlanPostDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useUpdateContent } from "@/hooks/production-plans/useUpdateContent";
import { isAllApproved, isOpenContent, isShotContent } from "@/utils/production-plans/planContentStatus";

// "Shoot completed" once all three have approved: it asks when the content is posted and puts it in the calendar.
// Someone who may not add posts only marks it as shot. Then "Add to calendar" waits for someone who may
export function ContentShootButton({ content, clientId, access }) {
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const update = useUpdateContent(content.id);

  const canComplete = access.canCompleteShoot && isOpenContent(content) && isAllApproved(content);
  const canAdd = access.canAddPosts && isShotContent(content);
  if (!canComplete && !canAdd) return null;

  const title = canComplete ? "Shoot completed" : "Add to calendar";
  const Icon = canComplete ? Camera : CalendarPlus;
  const markAsShot = () =>
    update.mutate({ data: { shoot_completed: true }, message: `"${content.item_name}" is shot.` });

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={update.isPending}
        onClick={access.canAddPosts ? () => setIsPlanOpen(true) : markAsShot}
      >
        {update.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Icon aria-hidden="true" />}
        {title}
      </Button>
      <AnimatePresence>
        {isPlanOpen ? (
          <PlanPostDialog content={content} clientId={clientId} title={title} onClose={() => setIsPlanOpen(false)} />
        ) : null}
      </AnimatePresence>
    </>
  );
}
